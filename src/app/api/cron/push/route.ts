import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { pushMessage } from "@/lib/push/messages";
import { isPushConfigured, sendPush } from "@/lib/push/server";
import { PUSH_TOPICS, type PushTopic } from "@/lib/push/shared";
import { getAdminSupabase } from "@/lib/supabase/server";

export const maxDuration = 60;

const BATCH = 1000;
const PARALLEL = 25;
/** Pas plus d'un rappel « menu » tous les 5 jours. */
const MIN_GAP_MS = 5 * 24 * 3600 * 1000;

/**
 * GET /api/cron/push?topic=menu|ticket : déclenché par Vercel Cron.
 * N'envoie qu'aux appareils inscrits à ce sujet ; supprime les abonnements expirés.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return jsonError(401, "Non autorisé.", "unauthorized");
  }
  const topic = new URL(request.url).searchParams.get("topic") as PushTopic | null;
  if (!topic || !PUSH_TOPICS.includes(topic)) return jsonError(400, "Sujet inconnu.", "invalid_topic");
  if (!isPushConfigured()) return NextResponse.json({ ok: true, sent: 0, skipped: "push_not_configured" });
  const admin = getAdminSupabase();
  if (!admin) return jsonError(503, "Base de données indisponible.", "db_unavailable");

  const threshold = new Date(Date.now() - MIN_GAP_MS).toISOString();
  const { data: rows, error } = await admin
    .from("push_subscriptions")
    .select("id, endpoint, p256dh, auth, locale, last_sent_at")
    .contains("topics", [topic])
    .limit(BATCH);
  if (error) return jsonError(500, "Lecture impossible.", "db_error");

  // `last_sent_at` ne suit que le rappel « menu » (évite un doublon si la tâche est relancée).
  const due = (rows ?? []).filter((r) => topic === "ticket" || !r.last_sent_at || r.last_sent_at < threshold);
  let sent = 0;
  const gone: string[] = [];
  const delivered: string[] = [];
  for (let i = 0; i < due.length; i += PARALLEL) {
    const chunk = due.slice(i, i + PARALLEL);
    const results = await Promise.all(chunk.map((r) => sendPush(r, pushMessage(topic, r.locale))));
    results.forEach((res, k) => {
      if (res === "ok") {
        sent++;
        delivered.push(chunk[k].id);
      } else if (res === "gone") gone.push(chunk[k].id);
    });
  }
  if (gone.length) await admin.from("push_subscriptions").delete().in("id", gone);
  if (delivered.length && topic === "menu") {
    await admin.from("push_subscriptions").update({ last_sent_at: new Date().toISOString() }).in("id", delivered);
  }
  return NextResponse.json({ ok: true, topic, sent, removed: gone.length, candidates: rows?.length ?? 0 });
}
