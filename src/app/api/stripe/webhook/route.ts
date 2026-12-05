import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { jsonError } from "@/lib/api";
import { getStripe } from "@/lib/stripe/server";
import { rewardReferrerOnPayment, settleEarnedRewards } from "@/lib/referral/server";
import { upsertSubscription } from "@/lib/stripe/subscriptions";
import { getAdminSupabase } from "@/lib/supabase/server";

/**
 * POST /api/stripe/webhook
 * Reçoit les événements Stripe (signature vérifiée) et met à jour la table
 * `subscriptions` avec le client « service role » (la RLS interdit toute
 * écriture côté utilisateur sur cette table).
 */
export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const admin = getAdminSupabase();
  if (!stripe || !secret || !admin) {
    return jsonError(503, "Webhook non configuré.", "payments_disabled");
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return jsonError(400, "Signature manquante.", "bad_signature");

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return jsonError(400, "Signature invalide.", "bad_signature");
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.mode === "subscription" && session.subscription) {
        const subId = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
        const sub = await stripe.subscriptions.retrieve(subId);
        await upsertSubscription(admin, sub, session.client_reference_id);
        // Mois gagnés en parrainant avant d'avoir un compte de paiement : crédités maintenant.
        const userId = sub.metadata?.user_id || session.client_reference_id;
        if (userId) await settleEarnedRewards(admin, stripe, userId);
      }
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await upsertSubscription(admin, event.data.object);
      break;
    case "invoice.paid":
      // Première vraie facture d'un filleul : le parrain gagne 1 mois.
      await rewardReferrerOnPayment(admin, stripe, event.data.object);
      break;
    default:
      break;
  }
  return NextResponse.json({ received: true });
}
