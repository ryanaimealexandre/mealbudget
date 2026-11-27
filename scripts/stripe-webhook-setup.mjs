/**
 * Crée l'endpoint de webhook Stripe pour l'URL donnée et enregistre son secret
 * de signature dans .env.local (STRIPE_WEBHOOK_SECRET) SANS l'afficher.
 *
 * Usage : node --env-file=.env.local scripts/stripe-webhook-setup.mjs https://mon-domaine/api/stripe/webhook
 * Refuse une clé de production sauf avec --live. --out=<fichier> choisit le fichier où écrire le secret
 * (par défaut le fichier .env.local).
 */
import { readFileSync, writeFileSync } from "node:fs";
import Stripe from "stripe";

const url = process.argv[2];
const key = process.env.STRIPE_SECRET_KEY ?? "";
if (!url?.startsWith("https://")) {
  console.error("Indique l'URL https du webhook.");
  process.exit(1);
}
if (!key || (key.startsWith("sk_live_") && !process.argv.includes("--live"))) {
  console.error("Clé absente, ou clé de production sans --live.");
  process.exit(1);
}

const stripe = new Stripe(key);
const existing = await stripe.webhookEndpoints.list({ limit: 100 });
if (existing.data.some((e) => e.url === url)) {
  console.log("Un endpoint existe déjà pour cette URL : son secret n'est visible que dans le Dashboard Stripe.");
  process.exit(0);
}

const endpoint = await stripe.webhookEndpoints.create({
  url,
  description: "MealBudget — abonnements",
  enabled_events: [
    "checkout.session.completed",
    "customer.subscription.created",
    "customer.subscription.updated",
    "customer.subscription.deleted",
  ],
});

const outArg = process.argv.find((a) => a.startsWith("--out="));
const path = outArg ? outArg.slice("--out=".length) : ".env.local";
const lines = readFileSync(path, "utf8").split(/\r?\n/);
const index = lines.findIndex((l) => l.startsWith("STRIPE_WEBHOOK_SECRET="));
const line = `STRIPE_WEBHOOK_SECRET=${endpoint.secret}`;
if (index >= 0) lines[index] = line;
else lines.push(line);
writeFileSync(path, lines.join("\n"));
console.log(`Endpoint ${endpoint.id} créé (${endpoint.livemode ? "réel" : "test"}) ; secret enregistré dans ${path}.`);
