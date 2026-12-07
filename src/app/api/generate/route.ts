import { NextResponse } from "next/server";
import { jsonError, parseBody, rateLimit } from "@/lib/api";
import { getTier } from "@/lib/billing/entitlements";
import { LIMITS } from "@/lib/billing/plans";
import { currentWeekStart } from "@/lib/dates";
import { countUsageThisWeek, insertPlan, recordUsage } from "@/lib/db/plans";
import { generateRequestSchema } from "@/lib/domain/schemas";
import { generatePlan, randomSeed } from "@/lib/engine";
import { getCurrentUser } from "@/lib/supabase/server";

/**
 * POST /api/generate
 * Génère un menu de 7 jours à partir des contraintes de l'utilisateur.
 *
 * - Utilisateur connecté (Supabase configuré) : la limite du plan gratuit est
 *   vérifiée côté serveur et le menu est enregistré dans son historique.
 * - Visiteur : le menu est renvoyé et sauvegardé uniquement dans son navigateur.
 */
export async function POST(request: Request) {
  if (!rateLimit(request, "generate", 30, 60_000)) {
    return jsonError(429, "Trop de demandes. Réessaie dans une minute.", "rate_limited");
  }
  const body = await parseBody(request, generateRequestSchema);
  if (!body.ok) return body.response;
  const { overrides } = body.data;
  const seed = body.data.seed ?? randomSeed();

  const session = await getCurrentUser();
  const tier = session ? await getTier(session.supabase, session.user.id) : "free";
  // Recettes perso : 3 avec l'offre gratuite, 30 avec Premium.
  const input = { ...body.data.input, customRecipes: body.data.input.customRecipes?.slice(0, LIMITS[tier].customRecipes) };
  if (session) {
    const used = await countUsageThisWeek(session.supabase, session.user.id, "generation");
    if (used >= LIMITS[tier].generationsPerWeek) {
      return jsonError(
        402,
        "Tu as déjà généré ton menu de la semaine avec l'offre gratuite. Passe Premium pour des générations illimitées.",
        "limit_reached",
      );
    }
  }

  const result = generatePlan(input, { seed, overrides, variety: true });
  if (!result.ok) return jsonError(422, result.error, "no_solution");

  const weekStart = currentWeekStart();
  let remoteId: string | null = null;
  if (session) {
    await recordUsage(session.supabase, session.user.id, "generation");
    remoteId = await insertPlan(
      session.supabase,
      session.user.id,
      { weekStart, input, seed: result.seed, meals: result.meals, summary: result.summary },
      overrides,
    );
  }

  return NextResponse.json({
    meals: result.meals,
    summary: result.summary,
    warnings: result.warnings,
    seed: result.seed,
    weekStart,
    remoteId,
  });
}
