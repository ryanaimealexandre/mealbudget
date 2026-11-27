import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";
import { generatorInputSchema, priceOverridesSchema } from "@/lib/domain/schemas";
import { getCurrentUser } from "@/lib/supabase/server";

/** GET /api/preferences : profil alimentaire enregistré. */
export async function GET() {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const { data } = await session.supabase
    .from("user_preferences")
    .select("preferences, price_overrides")
    .eq("user_id", session.user.id)
    .maybeSingle();
  const parsed = generatorInputSchema.safeParse(data?.preferences);
  return NextResponse.json({
    preferences: parsed.success ? parsed.data : null,
    priceOverrides: data?.price_overrides ?? null,
  });
}

const schema = z.object({ preferences: generatorInputSchema, priceOverrides: priceOverridesSchema });

/** PUT /api/preferences : enregistre le profil alimentaire et les prix personnalisés. */
export async function PUT(request: Request) {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const body = await parseBody(request, schema);
  if (!body.ok) return body.response;
  const { error } = await session.supabase.from("user_preferences").upsert(
    {
      user_id: session.user.id,
      preferences: body.data.preferences,
      price_overrides: body.data.priceOverrides,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) return jsonError(500, "Impossible d'enregistrer les préférences.", "db_error");
  return NextResponse.json({ ok: true });
}
