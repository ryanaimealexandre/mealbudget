/**
 * Configuration Stripe. Les paiements restent DÉSACTIVÉS tant que la clé
 * secrète et les identifiants de prix ne sont pas renseignés : aucun paiement
 * réel ne peut être déclenché sans configuration explicite.
 */
export function isStripeConfigured(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY &&
      process.env.STRIPE_PRICE_MONTHLY &&
      process.env.STRIPE_PRICE_YEARLY &&
      // Sans la clé service role, un paiement ne pourrait pas activer Premium.
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

export function stripePriceId(offer: "monthly" | "yearly"): string | undefined {
  return offer === "monthly" ? process.env.STRIPE_PRICE_MONTHLY : process.env.STRIPE_PRICE_YEARLY;
}

export function offerFromPriceId(priceId: string | null | undefined): "monthly" | "yearly" | null {
  if (!priceId) return null;
  if (priceId === process.env.STRIPE_PRICE_MONTHLY) return "monthly";
  if (priceId === process.env.STRIPE_PRICE_YEARLY) return "yearly";
  return null;
}
