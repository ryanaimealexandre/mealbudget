import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server";
import { absoluteUrl } from "@/lib/site";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function unsubscribe(token: string | null): Promise<boolean> {
  if (!token || !UUID.test(token)) return false;
  const admin = getAdminSupabase();
  if (!admin) return false;
  const { data, error } = await admin
    .from("user_preferences")
    .update({ weekly_reminder: false })
    .eq("reminder_token", token)
    .select("user_id");
  return !error && (data?.length ?? 0) > 0;
}

/** Lien de désinscription de l'e-mail : coupe le rappel puis affiche la confirmation. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const ok = await unsubscribe(url.searchParams.get("token"));
  const lang = url.searchParams.get("lang") === "en" ? "&lang=en" : "";
  return NextResponse.redirect(absoluteUrl(`/desinscription?status=${ok ? "ok" : "error"}${lang}`), 303);
}

/** Désinscription en un clic (RFC 8058, en-tête List-Unsubscribe-Post). */
export async function POST(request: Request) {
  const ok = await unsubscribe(new URL(request.url).searchParams.get("token"));
  return NextResponse.json({ ok }, { status: ok ? 200 : 400 });
}
