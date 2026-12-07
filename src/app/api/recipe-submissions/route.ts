import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, parseBody, rateLimit } from "@/lib/api";
import { customRecipeSchema } from "@/lib/domain/schemas";
import { getAdminSupabase, getCurrentUser } from "@/lib/supabase/server";

export type SubmissionStatus = "pending" | "approved" | "rejected";

/** GET /api/recipe-submissions : statut des recettes que l'utilisateur a proposées. */
export async function GET() {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const { data } = await session.supabase
    .from("recipe_submissions")
    .select("recipe_id, status, review_note")
    .eq("user_id", session.user.id);
  const submissions = Object.fromEntries(
    (data ?? []).map((s) => [s.recipe_id as string, { status: s.status as SubmissionStatus, note: (s.review_note as string | null) ?? null }]),
  );
  return NextResponse.json({ submissions });
}

const schema = z.object({ recipe: customRecipeSchema });

/**
 * POST /api/recipe-submissions : propose une recette perso au catalogue public.
 * Elle entre dans une file de validation : rien n'est publié sans relecture.
 */
export async function POST(request: Request) {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connecte-toi pour proposer une recette.", "unauthorized");
  if (!rateLimit(request, `submit:${session.user.id}`, 10, 60 * 60 * 1000)) {
    return jsonError(429, "Trop de propositions d'un coup. Réessaie plus tard.", "rate_limited");
  }
  const body = await parseBody(request, schema);
  if (!body.ok) return body.response;
  const admin = getAdminSupabase();
  if (!admin) return jsonError(503, "Les propositions ne sont pas disponibles pour le moment.", "unavailable");

  const { recipe } = body.data;
  const { data: existing } = await admin
    .from("recipe_submissions")
    .select("status")
    .eq("user_id", session.user.id)
    .eq("recipe_id", recipe.id)
    .maybeSingle();
  if (existing?.status === "approved") return NextResponse.json({ status: "approved" });

  const { error } = await admin.from("recipe_submissions").upsert(
    {
      user_id: session.user.id,
      recipe_id: recipe.id,
      recipe,
      status: "pending",
      review_note: null,
      reviewed_at: null,
      created_at: new Date().toISOString(),
    },
    { onConflict: "user_id,recipe_id" },
  );
  if (error) return jsonError(500, "Impossible d'envoyer la proposition.", "db_error");
  return NextResponse.json({ status: "pending" });
}
