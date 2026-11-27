import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, parseBody, rateLimit } from "@/lib/api";
import { getTier } from "@/lib/billing/entitlements";
import { LIMITS } from "@/lib/billing/plans";
import { countUsageThisWeek, recordUsage } from "@/lib/db/plans";
import { replaceRequestSchema } from "@/lib/domain/schemas";
import { suggestReplacements } from "@/lib/engine";
import { getCurrentUser } from "@/lib/supabase/server";

/**
 * POST /api/replace
 * Propose 3 alternatives (moins chère, plus rapide, plus simple) pour un repas.
 * Avec `commit: true`, le remplacement choisi est comptabilisé pour un
 * utilisateur connecté (limite de l'offre gratuite).
 */
const schema = replaceRequestSchema.extend({ commit: z.boolean().optional() });

export async function POST(request: Request) {
  if (!rateLimit(request, "replace", 60, 60_000)) {
    return jsonError(429, "Trop de demandes. Réessaie dans une minute.", "rate_limited");
  }
  const body = await parseBody(request, schema);
  if (!body.ok) return body.response;
  const { input, meals, mealIndex, overrides, commit } = body.data;
  if (mealIndex >= meals.length) return jsonError(400, "Repas introuvable.", "invalid_body");

  const session = await getCurrentUser();
  if (session) {
    const tier = await getTier(session.supabase, session.user.id);
    const used = await countUsageThisWeek(session.supabase, session.user.id, "replacement");
    if (used >= LIMITS[tier].replacementsPerWeek) {
      return jsonError(
        402,
        "Tu as utilisé tes 3 remplacements gratuits de la semaine. Passe Premium pour des remplacements illimités.",
        "limit_reached",
      );
    }
    if (commit) {
      await recordUsage(session.supabase, session.user.id, "replacement");
      return NextResponse.json({ ok: true });
    }
  }

  const options = suggestReplacements(meals, mealIndex, input, overrides ?? {});
  return NextResponse.json({ options });
}
