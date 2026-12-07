import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";
import { isCustomRecipeId } from "@/lib/catalog/custom";
import { RECIPES } from "@/lib/catalog/recipes";
import { getCurrentUser } from "@/lib/supabase/server";

const recipeIds = new Set(RECIPES.map((r) => r.id));
/** Recette du catalogue ou recette perso (« Mes recettes »). */
const knownId = (id: string) => recipeIds.has(id) || isCustomRecipeId(id);

/** GET /api/favorites : recettes favorites du compte. */
export async function GET() {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const { data } = await session.supabase
    .from("user_preferences")
    .select("favorite_recipes")
    .eq("user_id", session.user.id)
    .maybeSingle();
  const favorites = ((data?.favorite_recipes as string[] | null) ?? []).filter(knownId);
  return NextResponse.json({ favorites });
}

const schema = z.object({
  favorites: z.array(z.string().refine(knownId, "Recette inconnue")).max(200),
});

/** PUT /api/favorites : remplace la liste des recettes favorites. */
export async function PUT(request: Request) {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const body = await parseBody(request, schema);
  if (!body.ok) return body.response;
  const { error } = await session.supabase.from("user_preferences").upsert(
    {
      user_id: session.user.id,
      favorite_recipes: [...new Set(body.data.favorites)],
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) return jsonError(500, "Impossible d'enregistrer les favoris.", "db_error");
  return NextResponse.json({ ok: true });
}
