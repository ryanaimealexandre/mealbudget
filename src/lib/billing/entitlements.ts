import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { PlanTier } from "./plans";

const ACTIVE = new Set(["active", "trialing"]);

/** Niveau d'abonnement d'un utilisateur, lu dans la table `subscriptions` (RLS : lecture de sa propre ligne). */
export async function getTier(supabase: SupabaseClient, userId: string): Promise<PlanTier> {
  const { data } = await supabase
    .from("subscriptions")
    .select("status, current_period_end")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data || !ACTIVE.has(data.status)) return "free";
  if (data.current_period_end && new Date(data.current_period_end).getTime() < Date.now()) return "free";
  return "premium";
}
