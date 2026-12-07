import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";
import { customRecipeSchema } from "@/lib/domain/schemas";
import { getCurrentUser } from "@/lib/supabase/server";

const MAX = 30;

/** GET /api/custom-recipes : recettes perso du compte (les entrées invalides sont ignorées). */
export async function GET() {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const { data } = await session.supabase
    .from("user_preferences")
    .select("custom_recipes")
    .eq("user_id", session.user.id)
    .maybeSingle();
  const raw = Array.isArray(data?.custom_recipes) ? (data.custom_recipes as unknown[]) : [];
  const recipes = raw.flatMap((r) => {
    const parsed = customRecipeSchema.safeParse(r);
    return parsed.success ? [parsed.data] : [];
  });
  return NextResponse.json({ recipes });
}

const schema = z.object({ recipes: z.array(customRecipeSchema).max(MAX) });

/** PUT /api/custom-recipes : remplace la liste des recettes perso. */
export async function PUT(request: Request) {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const body = await parseBody(request, schema);
  if (!body.ok) return body.response;
  const ids = new Set(body.data.recipes.map((r) => r.id));
  if (ids.size !== body.data.recipes.length) return jsonError(400, "Recettes en double.", "invalid_body");
  const { error } = await session.supabase.from("user_preferences").upsert(
    { user_id: session.user.id, custom_recipes: body.data.recipes, updated_at: new Date().toISOString() },
    { onConflict: "user_id" },
  );
  if (error) return jsonError(500, "Impossible d'enregistrer tes recettes.", "db_error");
  return NextResponse.json({ ok: true });
}
