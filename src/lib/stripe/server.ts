import "server-only";

import Stripe from "stripe";
import { isStripeConfigured } from "./config";

let stripe: Stripe | null = null;

/** Client Stripe serveur, ou null si les clés ne sont pas configurées. */
export function getStripe(): Stripe | null {
  if (!isStripeConfigured()) return null;
  if (!stripe) stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { appInfo: { name: "MealBudget" } });
  return stripe;
}

/** Fin de période d'un abonnement (champ déplacé sur les items dans les versions récentes de l'API). */
export function subscriptionPeriodEnd(sub: Stripe.Subscription): string | null {
  const item = sub.items?.data?.[0] as (Stripe.SubscriptionItem & { current_period_end?: number }) | undefined;
  const legacy = (sub as Stripe.Subscription & { current_period_end?: number }).current_period_end;
  const ts = item?.current_period_end ?? legacy;
  return ts ? new Date(ts * 1000).toISOString() : null;
}
