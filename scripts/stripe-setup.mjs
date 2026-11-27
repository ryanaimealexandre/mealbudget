/**
 * Crée (ou retrouve) dans Stripe le produit « MealBudget Premium », ses deux prix
 * (3,99 €/mois et 29,99 €/an, TTC) et la configuration du portail client.
 * Idempotent : les prix sont retrouvés par leur lookup_key.
 *
 * Usage : npm run stripe:setup        (lit STRIPE_SECRET_KEY dans .env.local)
 * Par sécurité, le script refuse une clé de production sauf avec --live.
 */
import Stripe from "stripe";

const key = process.env.STRIPE_SECRET_KEY ?? "";
const allowLive = process.argv.includes("--live");
if (!key) {
  console.error("STRIPE_SECRET_KEY manquante dans .env.local");
  process.exit(1);
}
if (/^(sk|rk)_live_/.test(key) && !allowLive) {
  console.error("Clé de PRODUCTION détectée : relance avec --live si c'est voulu.");
  process.exit(1);
}

const stripe = new Stripe(key);
const mode = /^(sk|rk)_live_/.test(key) ? "réel" : "test";

const PRICES = [
  { lookup_key: "mealbudget_premium_monthly", unit_amount: 399, interval: "month", nickname: "Premium mensuel", env: "STRIPE_PRICE_MONTHLY" },
  { lookup_key: "mealbudget_premium_yearly", unit_amount: 2999, interval: "year", nickname: "Premium annuel", env: "STRIPE_PRICE_YEARLY" },
];

const existing = await stripe.prices.list({ lookup_keys: PRICES.map((p) => p.lookup_key), expand: ["data.product"] });
let productId = existing.data[0]?.product?.id;
if (!productId) {
  const product = await stripe.products.create({
    name: "MealBudget Premium",
    description: "Générations de menus et remplacements illimités, historique complet, optimisation du budget, profils multiples.",
    metadata: { app: "mealbudget" },
  });
  productId = product.id;
}

const ids = {};
for (const p of PRICES) {
  const found = existing.data.find((x) => x.lookup_key === p.lookup_key);
  const price =
    found ??
    (await stripe.prices.create({
      product: productId,
      currency: "eur",
      unit_amount: p.unit_amount,
      recurring: { interval: p.interval },
      tax_behavior: "inclusive",
      nickname: p.nickname,
      lookup_key: p.lookup_key,
    }));
  ids[p.env] = price.id;
}

const portals = await stripe.billingPortal.configurations.list({ limit: 1, is_default: true });
if (portals.data.length === 0) {
  await stripe.billingPortal.configurations.create({
    name: "MealBudget",
    business_profile: { headline: "MealBudget — gère ton abonnement Premium" },
    features: {
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      customer_update: { enabled: true, allowed_updates: ["email", "name", "address"] },
      subscription_cancel: {
        enabled: true,
        mode: "at_period_end",
        cancellation_reason: { enabled: true, options: ["too_expensive", "unused", "missing_features", "switched_service", "other"] },
      },
      subscription_update: {
        enabled: true,
        default_allowed_updates: ["price"],
        proration_behavior: "create_prorations",
        products: [{ product: productId, prices: Object.values(ids) }],
      },
    },
  });
}

console.log(`Mode ${mode} — produit ${productId}`);
for (const [env, id] of Object.entries(ids)) console.log(`${env}=${id}`);
