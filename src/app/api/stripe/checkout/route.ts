import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";
import { absoluteUrl } from "@/lib/site";
import { stripePriceId } from "@/lib/stripe/config";
import { getStripe } from "@/lib/stripe/server";
import { getAdminSupabase, getCurrentUser } from "@/lib/supabase/server";

const schema = z.object({ offer: z.enum(["monthly", "yearly"]) });

/**
 * POST /api/stripe/checkout : crée une session Stripe Checkout (abonnement).
 * Renvoie 503 tant que Stripe n'est pas configuré : aucun paiement n'est possible.
 */
export async function POST(request: Request) {
  const stripe = getStripe();
  if (!stripe) {
    return jsonError(503, "Les paiements ne sont pas encore activés sur ce site.", "payments_disabled");
  }
  if (!getAdminSupabase()) {
    return jsonError(503, "Configuration incomplète : l'abonnement ne pourrait pas être activé.", "payments_disabled");
  }
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connecte-toi pour passer Premium.", "unauthorized");
  const body = await parseBody(request, schema);
  if (!body.ok) return body.response;

  const price = stripePriceId(body.data.offer);
  if (!price) return jsonError(503, "Offre non configurée.", "payments_disabled");

  // Réutilise le client Stripe existant si l'utilisateur a déjà souscrit.
  const { data: existing } = await session.supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", session.user.id)
    .maybeSingle();

  const checkout = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price, quantity: 1 }],
    client_reference_id: session.user.id,
    customer: existing?.stripe_customer_id ?? undefined,
    customer_email: existing?.stripe_customer_id ? undefined : (session.user.email ?? undefined),
    subscription_data: { metadata: { user_id: session.user.id, offer: body.data.offer } },
    metadata: { user_id: session.user.id },
    allow_promotion_codes: true,
    success_url: `${absoluteUrl("/profil")}?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: absoluteUrl("/tarifs?checkout=cancel"),
  });

  return NextResponse.json({ url: checkout.url });
}
