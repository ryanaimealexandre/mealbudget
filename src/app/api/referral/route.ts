import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { REFERRAL_YEARLY_CAP } from "@/lib/referral/server";
import { getCurrentUser } from "@/lib/supabase/server";

/** GET /api/referral : code de parrainage du compte et bilan (amis inscrits, mois gagnés). */
export async function GET() {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const [{ data: code }, { data: rows }] = await Promise.all([
    session.supabase.from("referral_codes").select("code").eq("user_id", session.user.id).maybeSingle(),
    session.supabase.from("referrals").select("reward_status").eq("referrer_id", session.user.id),
  ]);
  const list = rows ?? [];
  return NextResponse.json({
    code: (code?.code as string | undefined) ?? null,
    stats: {
      signedUp: list.length,
      subscribed: list.filter((r) => r.reward_status !== "pending").length,
      monthsEarned: list.filter((r) => r.reward_status === "credited").length,
      monthsWaiting: list.filter((r) => r.reward_status === "earned").length,
    },
    yearlyCap: REFERRAL_YEARLY_CAP,
  });
}
