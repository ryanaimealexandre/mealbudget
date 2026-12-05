import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";
import { isEmailConfigured } from "@/lib/email/brevo";
import { getCurrentUser } from "@/lib/supabase/server";

/** GET /api/reminders : état du rappel du dimanche. */
export async function GET() {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const { data } = await session.supabase
    .from("user_preferences")
    .select("weekly_reminder, locale")
    .eq("user_id", session.user.id)
    .maybeSingle();
  return NextResponse.json({
    enabled: Boolean(data?.weekly_reminder),
    locale: data?.locale === "en" ? "en" : "fr",
    available: isEmailConfigured(),
  });
}

const schema = z.object({ enabled: z.boolean(), locale: z.enum(["fr", "en"]).optional() });

/** PUT /api/reminders : active ou coupe le rappel (consentement explicite). */
export async function PUT(request: Request) {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const body = await parseBody(request, schema);
  if (!body.ok) return body.response;
  const { error } = await session.supabase.from("user_preferences").upsert(
    {
      user_id: session.user.id,
      weekly_reminder: body.data.enabled,
      ...(body.data.locale ? { locale: body.data.locale } : {}),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) return jsonError(500, "Impossible d'enregistrer le rappel.", "db_error");
  return NextResponse.json({ ok: true, enabled: body.data.enabled });
}
