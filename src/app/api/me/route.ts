import { connection, NextResponse } from "next/server";
import { getTier } from "@/lib/billing/entitlements";
import { countUsageThisWeek } from "@/lib/db/plans";
import { isStripeConfigured } from "@/lib/stripe/config";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

/** GET /api/me : état du compte (connexion, abonnement, usage de la semaine). */
export async function GET() {
  await connection(); // toujours évaluée à la requête (jamais prérendue)
  const base = { supabase: isSupabaseConfigured(), payments: isStripeConfigured() };
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ ...base, user: null, tier: "free" });
  const [tier, generations, replacements, subscription] = await Promise.all([
    getTier(session.supabase, session.user.id),
    countUsageThisWeek(session.supabase, session.user.id, "generation"),
    countUsageThisWeek(session.supabase, session.user.id, "replacement"),
    session.supabase
      .from("subscriptions")
      .select("offer, current_period_end, cancel_at_period_end")
      .eq("user_id", session.user.id)
      .maybeSingle()
      .then(({ data }) => data),
  ]);
  return NextResponse.json({
    ...base,
    user: { id: session.user.id, email: session.user.email },
    tier,
    usage: { generations, replacements },
    subscription: subscription
      ? {
          offer: subscription.offer,
          currentPeriodEnd: subscription.current_period_end,
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
        }
      : null,
  });
}
