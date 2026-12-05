import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";
import { deletePlan, updatePlanMeals } from "@/lib/db/plans";
import { plannedMealSchema } from "@/lib/domain/schemas";
import { getCurrentUser } from "@/lib/supabase/server";

const idSchema = z.uuid();

const updateSchema = z.object({
  meals: z.array(plannedMealSchema).min(1).max(21),
  summary: z.object({
    budget: z.number(),
    shoppingTotal: z.number().min(0),
    mealsTotal: z.number().min(0),
    leftoverValue: z.number().min(0),
    mealCount: z.number().int(),
    overBudget: z.boolean(),
  }),
});

/** PUT /api/plans/:id : met à jour les repas d'un menu (après remplacement). */
export async function PUT(request: NextRequest, ctx: RouteContext<"/api/plans/[id]">) {
  const { id } = await ctx.params;
  if (!idSchema.safeParse(id).success) return jsonError(400, "Identifiant invalide.", "invalid_id");
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const body = await parseBody(request, updateSchema);
  if (!body.ok) return body.response;
  const ok = await updatePlanMeals(session.supabase, session.user.id, id, body.data.meals, body.data.summary);
  return ok ? NextResponse.json({ ok: true }) : jsonError(404, "Menu introuvable.", "not_found");
}

const spentSchema = z.object({ actualSpent: z.number().min(0).max(10_000).nullable() });

/** PATCH /api/plans/:id : enregistre le montant réellement payé en caisse (null = effacé). */
export async function PATCH(request: NextRequest, ctx: RouteContext<"/api/plans/[id]">) {
  const { id } = await ctx.params;
  if (!idSchema.safeParse(id).success) return jsonError(400, "Identifiant invalide.", "invalid_id");
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const body = await parseBody(request, spentSchema);
  if (!body.ok) return body.response;
  const value = body.data.actualSpent === null ? null : Math.round(body.data.actualSpent * 100) / 100;
  const { data, error } = await session.supabase.from("weekly_plans").update({ actual_spent: value }).eq("id", id).select("id");
  if (error) return jsonError(500, "Impossible d'enregistrer le montant.", "db_error");
  return data && data.length > 0 ? NextResponse.json({ ok: true }) : jsonError(404, "Menu introuvable.", "not_found");
}

/** DELETE /api/plans/:id : supprime un menu de l'historique. */
export async function DELETE(_request: NextRequest, ctx: RouteContext<"/api/plans/[id]">) {
  const { id } = await ctx.params;
  if (!idSchema.safeParse(id).success) return jsonError(400, "Identifiant invalide.", "invalid_id");
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const ok = await deletePlan(session.supabase, id);
  return ok ? NextResponse.json({ ok: true }) : jsonError(404, "Menu introuvable.", "not_found");
}
