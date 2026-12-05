import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";
import { REFERRAL_COUPON, referredDiscountEligible } from "@/lib/referral/server";
import { absoluteUrl } from "@/lib/site";
import { stripePriceId } from "@/lib/stripe/config";
import { getStripe } from "@/lib/stripe/server";
import { getAdminSupabase, getCurrentUser } from "@/lib/supabase/server";

const schema = z.object({
  offer: z.enum(["monthly", "yearly"]),
  // Accord exprès pour l'exécution immédiate et renonciation au droit de rétractation (art. L221-28 C. conso).
  waiver: z.literal(true, { error: "Tu dois accepter l'accès immédiat et la renonciation au droit de rétractation." }),
  locale: z.enum(["fr", "en"]).optional(),
});

const WAIVER_REMINDER = {
  fr: "Tu as demandé l'accès immédiat à Premium et renoncé à ton droit de rétractation de 14 jours. Résiliation possible à tout moment depuis ton profil.",
  en: "You asked for immediate access to Premium and waived your 14-day right of withdrawal. You can cancel at any time from your profile.",
} as const;

/**
 * POST /api/stripe/checkout : crée une session Stripe Checkout (abonnement).
 * Renvoie 503 tant que Stripe n'est pas configuré : aucun paiement n'est possible.
 */
export async function POST(request: Request) {
  const stripe = getStripe();
  if (!stripe) {
    return jsonError(503, "Les paiements ne sont pas encore activés sur ce site.", "payments_disabled");
  }
  const admin = getAdminSupabase();
  if (!admin) {
    return jsonError(503, "Configuration incomplète : l'abonnement ne pourrait pas être activé.", "payments_disabled");
  }
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connecte-toi pour passer Premium.", "unauthorized");
  const body = await parseBody(request, schema);
  if (!body.ok) return body.response;

  const price = stripePriceId(body.data.offer);
  if (!price) return jsonError(503, "Offre non configurée.", "payments_disabled");

  // Réutilise le client Stripe existant s'il existe dans le mode actuel (test ou réel) :
  // après un passage du mode test au mode réel, l'ancien identifiant n'existe plus.
  const { data: existing } = await session.supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", session.user.id)
    .maybeSingle();
  let customerId: string | undefined;
  if (existing?.stripe_customer_id) {
    try {
      const customer = await stripe.customers.retrieve(existing.stripe_customer_id);
      if (!customer.deleted) customerId = customer.id;
    } catch {
      customerId = undefined;
    }
  }

  // Filleul jamais abonné : 1er mois offert sur l'offre mensuelle (carte demandée pour la suite).
  const referral = body.data.offer === "monthly" && (await referredDiscountEligible(admin, session.user.id));

  const waiverAt = new Date().toISOString();
  const locale = body.data.locale ?? "fr";
  const checkout = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price, quantity: 1 }],
    client_reference_id: session.user.id,
    customer: customerId,
    customer_email: customerId ? undefined : (session.user.email ?? undefined),
    subscription_data: {
      metadata: { user_id: session.user.id, offer: body.data.offer, withdrawal_waiver_at: waiverAt },
    },
    metadata: { user_id: session.user.id, withdrawal_waiver_at: waiverAt },
    // Rappel de l'accord sur la page de paiement (support durable : reçu et récapitulatif Stripe).
    custom_text: {
      submit: {
        message: WAIVER_REMINDER[locale],
      },
    },
    // Codes promo réservés à l'offre mensuelle : une remise « 1 mois » s'appliquerait sinon
    // à toute la première facture annuelle (un an offert ou à -50 %).
    // (Stripe n'accepte pas à la fois une remise appliquée et la saisie d'un code.)
    ...(referral ? { discounts: [{ coupon: REFERRAL_COUPON }] } : { allow_promotion_codes: body.data.offer === "monthly" }),
    locale,
    // Pas de carte demandée quand rien n'est à payer (code promo à 100 % pour les bêta-testeurs).
    // À la fin de la remise, sans moyen de paiement, l'abonnement passe en impayé et Premium s'arrête.
    payment_method_collection: referral ? "always" : "if_required",
    success_url: `${absoluteUrl("/profil")}?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: absoluteUrl(locale === "en" ? "/en/pricing?checkout=cancel" : "/tarifs?checkout=cancel"),
  });

  return NextResponse.json({ url: checkout.url });
}
