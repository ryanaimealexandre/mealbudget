import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, parseBody, rateLimit } from "@/lib/api";
import { isAllowedPushEndpoint, PUSH_TOPICS } from "@/lib/push/shared";
import { isPushConfigured } from "@/lib/push/server";
import { getAdminSupabase, getCurrentUser } from "@/lib/supabase/server";

const endpointSchema = z.string().max(1000).refine(isAllowedPushEndpoint, "Service de notification non reconnu.");

const subscribeSchema = z.object({
  subscription: z.object({
    endpoint: endpointSchema,
    keys: z.object({ p256dh: z.string().min(10).max(200), auth: z.string().min(4).max(100) }),
  }),
  topics: z.array(z.enum(PUSH_TOPICS)).max(PUSH_TOPICS.length),
  locale: z.enum(["fr", "en"]),
});

/**
 * POST /api/push : enregistre (ou met à jour) l'abonnement de cet appareil.
 * Inscription volontaire uniquement : appelé après que l'utilisateur a coché
 * les notifications voulues et accepté l'autorisation du navigateur.
 */
export async function POST(request: Request) {
  if (!rateLimit(request, "push", 20, 60_000)) return jsonError(429, "Trop de demandes, réessaie dans une minute.", "rate_limited");
  if (!isPushConfigured()) return jsonError(503, "Notifications indisponibles pour le moment.", "push_not_configured");
  const body = await parseBody(request, subscribeSchema);
  if (!body.ok) return body.response;
  const admin = getAdminSupabase();
  if (!admin) return jsonError(503, "Base de données indisponible.", "db_unavailable");
  const { subscription, topics, locale } = body.data;

  if (topics.length === 0) {
    await admin.from("push_subscriptions").delete().eq("endpoint", subscription.endpoint);
    return NextResponse.json({ ok: true, subscribed: false });
  }
  const session = await getCurrentUser();
  const { error } = await admin.from("push_subscriptions").upsert(
    {
      endpoint: subscription.endpoint,
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
      topics: [...new Set(topics)],
      locale,
      ...(session ? { user_id: session.user.id } : {}),
    },
    { onConflict: "endpoint" },
  );
  if (error) return jsonError(500, "Impossible d'enregistrer les notifications.", "db_error");
  return NextResponse.json({ ok: true, subscribed: true });
}

/** DELETE /api/push : désinscription de cet appareil. */
export async function DELETE(request: Request) {
  if (!rateLimit(request, "push", 20, 60_000)) return jsonError(429, "Trop de demandes, réessaie dans une minute.", "rate_limited");
  const body = await parseBody(request, z.object({ endpoint: endpointSchema }));
  if (!body.ok) return body.response;
  const admin = getAdminSupabase();
  if (!admin) return jsonError(503, "Base de données indisponible.", "db_unavailable");
  await admin.from("push_subscriptions").delete().eq("endpoint", body.data.endpoint);
  return NextResponse.json({ ok: true });
}
