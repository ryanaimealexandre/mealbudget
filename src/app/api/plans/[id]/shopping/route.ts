import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";
import { saveShoppingState } from "@/lib/db/plans";
import { getCurrentUser } from "@/lib/supabase/server";

const stateSchema = z.object({
  checked: z.record(z.string().max(60), z.boolean()),
  packs: z.record(z.string().max(60), z.number().int().min(0).max(99)),
  removed: z.record(z.string().max(60), z.boolean()),
});

/** PUT /api/plans/:id/shopping : enregistre les cases cochées et quantités de la liste de courses. */
export async function PUT(request: NextRequest, ctx: RouteContext<"/api/plans/[id]/shopping">) {
  const { id } = await ctx.params;
  if (!z.uuid().safeParse(id).success) return jsonError(400, "Identifiant invalide.", "invalid_id");
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const body = await parseBody(request, stateSchema);
  if (!body.ok) return body.response;
  const ok = await saveShoppingState(session.supabase, id, body.data);
  return ok ? NextResponse.json({ ok: true }) : jsonError(404, "Liste introuvable.", "not_found");
}
