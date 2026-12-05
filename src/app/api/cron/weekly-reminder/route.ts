import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { isEmailConfigured, sendEmail } from "@/lib/email/brevo";
import { reminderEmail } from "@/lib/email/reminder";
import { absoluteUrl, SITE } from "@/lib/site";
import { getAdminSupabase } from "@/lib/supabase/server";

export const maxDuration = 60;

const BATCH = 200;
const MIN_GAP_MS = 5 * 24 * 3600 * 1000;

/**
 * GET /api/cron/weekly-reminder : déclenché par Vercel Cron le dimanche.
 * N'envoie qu'aux comptes qui ont activé le rappel, au plus une fois tous les 5 jours.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return jsonError(401, "Non autorisé.", "unauthorized");
  }
  if (!isEmailConfigured()) return NextResponse.json({ ok: true, sent: 0, skipped: "email_not_configured" });
  const admin = getAdminSupabase();
  if (!admin) return jsonError(503, "Base de données indisponible.", "db_unavailable");

  const threshold = new Date(Date.now() - MIN_GAP_MS).toISOString();
  const { data: rows, error } = await admin
    .from("user_preferences")
    .select("user_id, locale, reminder_token, users!inner(email)")
    .eq("weekly_reminder", true)
    .or(`reminder_last_sent_at.is.null,reminder_last_sent_at.lt.${threshold}`)
    .limit(BATCH);
  if (error) return jsonError(500, "Lecture impossible.", "db_error");

  let sent = 0;
  for (const row of rows ?? []) {
    const users = row.users as { email: string | null } | { email: string | null }[] | null;
    const email = Array.isArray(users) ? users[0]?.email : users?.email;
    if (!email) continue;
    const locale = row.locale === "en" ? "en" : "fr";
    const unsubscribeUrl = absoluteUrl(`/api/reminders/unsubscribe?token=${row.reminder_token}${locale === "en" ? "&lang=en" : ""}`);
    const mail = reminderEmail({ locale, siteUrl: SITE.url, unsubscribeUrl });
    const ok = await sendEmail({
      to: email,
      ...mail,
      headers: {
        "List-Unsubscribe": `<${unsubscribeUrl}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
      tags: ["weekly-reminder"],
    });
    if (ok) {
      sent++;
      await admin.from("user_preferences").update({ reminder_last_sent_at: new Date().toISOString() }).eq("user_id", row.user_id);
    }
  }
  return NextResponse.json({ ok: true, sent, candidates: rows?.length ?? 0 });
}
