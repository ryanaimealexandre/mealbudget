import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";
import { saveShoppingState } from "@/lib/db/plans";
import { applyShoppingPatch, ownListForPlan, shoppingPatchSchema } from "@/lib/db/shared-lists";
import { getCurrentUser } from "@/lib/supabase/server";

const stateSchema = z.object({
  checked: z.record(z.string().max(60), z.boolean()),
  packs: z.record(z.string().max(60), z.number().int().min(0).max(99)),
  removed: z.record(z.string().max(60), z.boolean()),
});

async function context(ctx: RouteContext<"/api/plans/[id]/shopping">) {
  const { id } = await ctx.params;
  if (!z.uuid().safeParse(id).success) return { error: jsonError(400, "Identifiant invalide.", "invalid_id") } as const;
  const session = await getCurrentUser();
  if (!session) return { error: jsonError(401, "Connexion requise.", "unauthorized") } as const;
  return { id, session } as const;
}

/** GET /api/plans/:id/shopping : état de la liste (cases cochées…) et lien de partage éventuel. */
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/plans/[id]/shopping">) {
  const c = await context(ctx);
  if ("error" in c) return c.error;
  const list = await ownListForPlan(c.session.supabase, c.id);
  if (!list) return jsonError(404, "Liste introuvable.", "not_found");
  return NextResponse.json({ state: list.state, shareToken: list.shareToken, updatedAt: list.updatedAt });
}

/** PUT /api/plans/:id/shopping : remplace tout l'état de la liste. */
export async function PUT(request: NextRequest, ctx: RouteContext<"/api/plans/[id]/shopping">) {
  const c = await context(ctx);
  if ("error" in c) return c.error;
  const body = await parseBody(request, stateSchema);
  if (!body.ok) return body.response;
  const ok = await saveShoppingState(c.session.supabase, c.id, body.data);
  return ok ? NextResponse.json({ ok: true }) : jsonError(404, "Liste introuvable.", "not_found");
}

/** PATCH /api/plans/:id/shopping : n'envoie que les produits modifiés (évite d'écraser les coches d'un proche). */
export async function PATCH(request: NextRequest, ctx: RouteContext<"/api/plans/[id]/shopping">) {
  const c = await context(ctx);
  if ("error" in c) return c.error;
  const body = await parseBody(request, shoppingPatchSchema);
  if (!body.ok) return body.response;
  const list = await ownListForPlan(c.session.supabase, c.id);
  if (!list) return jsonError(404, "Liste introuvable.", "not_found");
  await applyShoppingPatch(c.session.supabase, list.id, body.data);
  return NextResponse.json({ ok: true });
}
