import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, parseBody, rateLimit } from "@/lib/api";
import { applyShoppingPatch, loadSharedState } from "@/lib/db/shared-lists";
import { getAdminSupabase } from "@/lib/supabase/server";

const NO_STORE = { "Cache-Control": "no-store" };

/** GET /api/shared-lists/:token : état de la liste partagée (rafraîchissement). */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/shared-lists/[token]">) {
  if (!rateLimit(request, "shared-get", 120, 60_000)) return jsonError(429, "Trop de requêtes.", "rate_limited");
  const { token } = await ctx.params;
  const admin = getAdminSupabase();
  if (!admin) return jsonError(503, "Service indisponible.", "unavailable");
  const shared = await loadSharedState(admin, token);
  if (!shared) return jsonError(404, "Ce lien de partage n'est plus actif.", "not_found");
  return NextResponse.json({ state: shared.state, updatedAt: shared.updatedAt }, { headers: NO_STORE });
}

// La personne invitée peut seulement cocher / décocher.
const schema = z
  .record(z.string().max(60), z.object({ checked: z.boolean() }).strict())
  .refine((p) => Object.keys(p).length > 0 && Object.keys(p).length <= 100, "Modification invalide.");

/** PATCH /api/shared-lists/:token : coche ou décoche des produits. */
export async function PATCH(request: NextRequest, ctx: RouteContext<"/api/shared-lists/[token]">) {
  if (!rateLimit(request, "shared-patch", 120, 60_000)) return jsonError(429, "Trop de requêtes.", "rate_limited");
  const { token } = await ctx.params;
  const body = await parseBody(request, schema);
  if (!body.ok) return body.response;
  const admin = getAdminSupabase();
  if (!admin) return jsonError(503, "Service indisponible.", "unavailable");
  const shared = await loadSharedState(admin, token);
  if (!shared) return jsonError(404, "Ce lien de partage n'est plus actif.", "not_found");
  await applyShoppingPatch(admin, shared.listId, body.data);
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
