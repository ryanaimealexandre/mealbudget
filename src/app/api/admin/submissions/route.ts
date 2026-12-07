import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/admin";
import { jsonError, parseBody } from "@/lib/api";
import { getAdminSupabase, getCurrentUser } from "@/lib/supabase/server";

async function requireAdmin() {
  const session = await getCurrentUser();
  if (!session || !isAdmin(session.user)) return null;
  return getAdminSupabase();
}

/** GET /api/admin/submissions?status=pending : file de relecture des recettes proposées. */
export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError(404, "Introuvable.", "not_found");
  const status = new URL(request.url).searchParams.get("status") ?? "pending";
  if (!["pending", "approved", "rejected"].includes(status)) return jsonError(400, "Statut inconnu.", "invalid");
  const { data, error } = await admin
    .from("recipe_submissions")
    .select("id, recipe_id, recipe, status, review_note, created_at, reviewed_at")
    .eq("status", status)
    .order("created_at", { ascending: true })
    .limit(100);
  if (error) return jsonError(500, "Lecture impossible.", "db_error");
  // Volontairement sans identité de l'auteur : la relecture porte sur la recette seule.
  return NextResponse.json({ submissions: data ?? [] });
}

const schema = z.object({
  id: z.string().uuid(),
  status: z.enum(["approved", "rejected"]),
  note: z.string().trim().max(500).optional(),
});

/** PATCH /api/admin/submissions : accepte ou refuse une proposition. */
export async function PATCH(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError(404, "Introuvable.", "not_found");
  const body = await parseBody(request, schema);
  if (!body.ok) return body.response;
  const { error } = await admin
    .from("recipe_submissions")
    .update({ status: body.data.status, review_note: body.data.note || null, reviewed_at: new Date().toISOString() })
    .eq("id", body.data.id);
  if (error) return jsonError(500, "Mise à jour impossible.", "db_error");
  return NextResponse.json({ ok: true });
}
