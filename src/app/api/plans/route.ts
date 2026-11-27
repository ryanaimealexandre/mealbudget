import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { getTier } from "@/lib/billing/entitlements";
import { LIMITS } from "@/lib/billing/plans";
import { listPlans } from "@/lib/db/plans";
import { getCurrentUser } from "@/lib/supabase/server";

/** GET /api/plans : historique des menus de l'utilisateur connecté. */
export async function GET() {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const tier = await getTier(session.supabase, session.user.id);
  const plans = await listPlans(session.supabase, LIMITS[tier].historyWeeks * 3);
  return NextResponse.json({ plans });
}
