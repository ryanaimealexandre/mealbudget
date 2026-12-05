import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { jsonError } from "@/lib/api";
import { newShareToken, ownListForPlan } from "@/lib/db/shared-lists";
import { getCurrentUser } from "@/lib/supabase/server";

async function context(ctx: RouteContext<"/api/plans/[id]/share">) {
  const { id } = await ctx.params;
  if (!z.uuid().safeParse(id).success) return { error: jsonError(400, "Identifiant invalide.", "invalid_id") } as const;
  const session = await getCurrentUser();
  if (!session) return { error: jsonError(401, "Connexion requise.", "unauthorized") } as const;
  const list = await ownListForPlan(session.supabase, id);
  if (!list) return { error: jsonError(404, "Liste introuvable.", "not_found") } as const;
  return { session, list } as const;
}

/** POST /api/plans/:id/share : crée (ou renvoie) le lien de partage de la liste de courses. */
export async function POST(_request: NextRequest, ctx: RouteContext<"/api/plans/[id]/share">) {
  const c = await context(ctx);
  if ("error" in c) return c.error;
  if (c.list.shareToken) return NextResponse.json({ shareToken: c.list.shareToken });
  const token = newShareToken();
  const { error } = await c.session.supabase.from("shopping_lists").update({ share_token: token }).eq("id", c.list.id);
  if (error) return jsonError(500, "Impossible de créer le lien.", "db_error");
  return NextResponse.json({ shareToken: token });
}

/** DELETE /api/plans/:id/share : désactive le lien (l'ancien lien ne fonctionne plus). */
export async function DELETE(_request: NextRequest, ctx: RouteContext<"/api/plans/[id]/share">) {
  const c = await context(ctx);
  if ("error" in c) return c.error;
  const { error } = await c.session.supabase.from("shopping_lists").update({ share_token: null }).eq("id", c.list.id);
  if (error) return jsonError(500, "Impossible de désactiver le lien.", "db_error");
  return NextResponse.json({ ok: true });
}
