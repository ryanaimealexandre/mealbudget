import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type Stripe from "stripe";

/**
 * Parrainage : « offre 1 mois à un ami, gagne 1 mois ».
 *  - le filleul reçoit son 1er mois Premium mensuel offert (coupon appliqué au paiement) ;
 *  - le parrain reçoit 1 mois (crédit sur son solde Stripe) dès que le filleul paie
 *    une première vraie facture, ce qui évite les faux comptes.
 */

export const REFERRAL_COUPON = "PARRAINAGE-1-MOIS";
export const REFERRAL_CODE = /^[A-Z0-9]{6,12}$/;
/** Nombre maximal de mois gagnés par an et par parrain. */
export const REFERRAL_YEARLY_CAP = 12;
/** Valeur d'un mois offert au parrain (prix de l'offre mensuelle, en centimes). */
export const REFERRAL_REWARD_CENTS = 399;

/** Le filleul a-t-il droit au mois offert ? (parrainé, jamais abonné auparavant) */
export async function referredDiscountEligible(admin: SupabaseClient, userId: string): Promise<boolean> {
  const [{ data: ref }, { data: sub }] = await Promise.all([
    admin.from("referrals").select("referred_id").eq("referred_id", userId).maybeSingle(),
    admin.from("subscriptions").select("stripe_subscription_id").eq("user_id", userId).maybeSingle(),
  ]);
  return Boolean(ref) && !sub?.stripe_subscription_id;
}

async function creditedThisYear(admin: SupabaseClient, referrerId: string): Promise<number> {
  const since = new Date(Date.now() - 365 * 24 * 3600 * 1000).toISOString();
  const { count } = await admin
    .from("referrals")
    .select("referred_id", { count: "exact", head: true })
    .eq("referrer_id", referrerId)
    .eq("reward_status", "credited")
    .gte("rewarded_at", since);
  return count ?? 0;
}

async function creditCustomer(stripe: Stripe, customerId: string, referredId: string): Promise<boolean> {
  try {
    await stripe.customers.createBalanceTransaction(
      customerId,
      { amount: -REFERRAL_REWARD_CENTS, currency: "eur", description: "Parrainage : 1 mois offert", metadata: { referred_id: referredId } },
      { idempotencyKey: `referral-reward-${referredId}` },
    );
    return true;
  } catch (e) {
    console.error("[parrainage] crédit impossible :", e instanceof Error ? e.message : e);
    return false;
  }
}

/** Le parrain a-t-il un client Stripe actif (dans le mode actuel) ? */
async function referrerCustomer(admin: SupabaseClient, stripe: Stripe, referrerId: string): Promise<string | null> {
  const { data } = await admin.from("subscriptions").select("stripe_customer_id").eq("user_id", referrerId).maybeSingle();
  const id = data?.stripe_customer_id as string | undefined;
  if (!id) return null;
  try {
    const customer = await stripe.customers.retrieve(id);
    return customer.deleted ? null : customer.id;
  } catch {
    return null;
  }
}

/**
 * Appelé quand une facture est payée (montant > 0). Si le payeur est un filleul dont
 * la récompense n'a pas encore été accordée, crédite le parrain (ou la met de côté).
 */
export async function rewardReferrerOnPayment(admin: SupabaseClient, stripe: Stripe, invoice: Stripe.Invoice): Promise<void> {
  if (!invoice.amount_paid || invoice.amount_paid <= 0) return;
  // L'identifiant du compte vient des métadonnées de l'abonnement (posées au paiement) ;
  // à défaut, du client Stripe déjà enregistré.
  let userId: string | undefined = invoice.parent?.subscription_details?.metadata?.user_id ?? undefined;
  if (!userId) {
    const customerId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
    if (!customerId) return;
    const { data: payer } = await admin.from("subscriptions").select("user_id").eq("stripe_customer_id", customerId).maybeSingle();
    userId = payer?.user_id as string | undefined;
  }
  if (!userId) return;

  // Verrou : seule la 1re exécution passe la récompense de « pending » à « earned ».
  const { data: claimed } = await admin
    .from("referrals")
    .update({ reward_status: "earned" })
    .eq("referred_id", userId)
    .eq("reward_status", "pending")
    .select("referred_id, referrer_id")
    .maybeSingle();
  if (!claimed) return;
  await settleEarnedRewards(admin, stripe, claimed.referrer_id as string);
}

/**
 * Transforme les récompenses « earned » d'un parrain en crédit Stripe (si le parrain a un
 * compte de paiement), en respectant le plafond annuel. Appelé aussi quand le parrain s'abonne.
 */
export async function settleEarnedRewards(admin: SupabaseClient, stripe: Stripe, referrerId: string): Promise<void> {
  const { data: earned } = await admin
    .from("referrals")
    .select("referred_id")
    .eq("referrer_id", referrerId)
    .eq("reward_status", "earned")
    .order("created_at", { ascending: true });
  if (!earned || earned.length === 0) return;
  const customerId = await referrerCustomer(admin, stripe, referrerId);
  if (!customerId) return; // crédité plus tard, quand le parrain s'abonnera

  let credited = await creditedThisYear(admin, referrerId);
  for (const row of earned) {
    const referredId = row.referred_id as string;
    if (credited >= REFERRAL_YEARLY_CAP) {
      await admin.from("referrals").update({ reward_status: "capped" }).eq("referred_id", referredId).eq("reward_status", "earned");
      continue;
    }
    if (await creditCustomer(stripe, customerId, referredId)) {
      await admin
        .from("referrals")
        .update({ reward_status: "credited", rewarded_at: new Date().toISOString() })
        .eq("referred_id", referredId)
        .eq("reward_status", "earned");
      credited++;
    }
  }
}
