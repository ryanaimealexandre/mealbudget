import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type Stripe from "stripe";
import { offerFromPriceId } from "./config";
import { subscriptionPeriodEnd } from "./server";

/**
 * Enregistre l'état d'un abonnement Stripe dans la table `subscriptions`.
 * Utilisé par le webhook ET par la synchronisation au retour du paiement /
 * du portail : l'abonnement est à jour même si un webhook n'arrive pas.
 * `admin` doit être le client « service role » (la RLS interdit l'écriture aux utilisateurs).
 */
export async function upsertSubscription(
  admin: SupabaseClient,
  sub: Stripe.Subscription,
  fallbackUserId?: string | null,
): Promise<boolean> {
  const userId = sub.metadata?.user_id || fallbackUserId;
  if (!userId) return false;
  const priceId = sub.items.data[0]?.price.id ?? null;
  const { error } = await admin.from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
      stripe_subscription_id: sub.id,
      status: sub.status,
      price_id: priceId,
      offer: offerFromPriceId(priceId),
      current_period_end: subscriptionPeriodEnd(sub),
      // Les versions récentes de l'API Stripe programment la résiliation via `cancel_at`
      // (et non plus toujours `cancel_at_period_end`) : on prend en compte les deux.
      cancel_at_period_end: sub.cancel_at_period_end || sub.cancel_at !== null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) console.error("[stripe] écriture de l'abonnement impossible :", error.message);
  return !error;
}
