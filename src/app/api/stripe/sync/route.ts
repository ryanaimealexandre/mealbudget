import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";
import { getTier } from "@/lib/billing/entitlements";
import { getStripe } from "@/lib/stripe/server";
import { upsertSubscription } from "@/lib/stripe/subscriptions";
import { getAdminSupabase, getCurrentUser } from "@/lib/supabase/server";

const schema = z.object({ sessionId: z.string().startsWith("cs_").max(200).optional() });

/**
 * POST /api/stripe/sync
 * Relit l'abonnement de l'utilisateur connecté directement chez Stripe et met
 * à jour la base. Appelée au retour de Checkout (avec `sessionId`) et du
 * portail client (sans), elle complète le webhook.
 */
export async function POST(request: Request) {
  const stripe = getStripe();
  const admin = getAdminSupabase();
  if (!stripe || !admin) return jsonError(503, "Les paiements ne sont pas encore activés sur ce site.", "payments_disabled");
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const body = await parseBody(request, schema);
  if (!body.ok) return body.response;
  const userId = session.user.id;

  let subscriptionId: string | null = null;
  if (body.data.sessionId) {
    const checkout = await stripe.checkout.sessions.retrieve(body.data.sessionId);
    // Une session de paiement ne peut activer que le compte qui l'a créée.
    if (checkout.client_reference_id !== userId) return jsonError(403, "Session de paiement invalide.", "forbidden");
    if (checkout.subscription) {
      subscriptionId = typeof checkout.subscription === "string" ? checkout.subscription : checkout.subscription.id;
    }
  } else {
    const { data } = await session.supabase
      .from("subscriptions")
      .select("stripe_subscription_id")
      .eq("user_id", userId)
      .maybeSingle();
    subscriptionId = data?.stripe_subscription_id ?? null;
  }

  if (subscriptionId) {
    const sub = await stripe.subscriptions.retrieve(subscriptionId);
    if (sub.metadata?.user_id && sub.metadata.user_id !== userId) return jsonError(403, "Abonnement invalide.", "forbidden");
    await upsertSubscription(admin, sub, userId);
  }
  return NextResponse.json({ tier: await getTier(session.supabase, userId) });
}
