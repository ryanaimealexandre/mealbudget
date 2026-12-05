import "server-only";

import { randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { GeneratorInput, PlannedMeal, PriceOverrides } from "../domain/types";
import { priceOverridesSchema } from "../domain/schemas";
import type { ShoppingUserState } from "../engine/shopping";

/**
 * Liste de courses partagée par lien secret. La personne qui reçoit le lien
 * peut seulement cocher / décocher les produits (pas de compte nécessaire).
 */

export const SHARE_TOKEN = /^[A-Za-z0-9_-]{20,64}$/;

export function newShareToken(): string {
  return randomBytes(24).toString("base64url"); // 32 caractères
}

/** Modification partielle : seuls les produits et champs présents sont mis à jour. */
export const shoppingPatchSchema = z
  .record(
    z.string().max(60),
    z.object({
      checked: z.boolean().optional(),
      removed: z.boolean().optional(),
      packs: z.number().int().min(0).max(99).nullable().optional(),
    }),
  )
  .refine((p) => Object.keys(p).length <= 300, "Trop de modifications.");
export type ShoppingPatch = z.infer<typeof shoppingPatchSchema>;

type ItemRow = { ingredient_id: string; checked: boolean; removed: boolean; packs_override: number | null };

export function stateFromItems(items: ItemRow[]): ShoppingUserState {
  const state: ShoppingUserState = { checked: {}, packs: {}, removed: {} };
  for (const item of items) {
    if (item.checked) state.checked[item.ingredient_id] = true;
    if (item.removed) state.removed[item.ingredient_id] = true;
    if (item.packs_override !== null) state.packs[item.ingredient_id] = item.packs_override;
  }
  return state;
}

/** Applique un patch aux lignes de la liste (client utilisateur via RLS, ou admin pour le lien partagé). */
export async function applyShoppingPatch(client: SupabaseClient, listId: string, patch: ShoppingPatch): Promise<void> {
  const entries = Object.entries(patch);
  await Promise.all(
    entries.map(([ingredientId, change]) => {
      const update: Record<string, unknown> = {};
      if (change.checked !== undefined) update.checked = change.checked;
      if (change.removed !== undefined) update.removed = change.removed;
      if (change.packs !== undefined) update.packs_override = change.packs;
      if (Object.keys(update).length === 0) return Promise.resolve();
      return client.from("shopping_list_items").update(update).eq("list_id", listId).eq("ingredient_id", ingredientId);
    }),
  );
  if (entries.length > 0) {
    await client.from("shopping_lists").update({ updated_at: new Date().toISOString() }).eq("id", listId);
  }
}

/** Liste du compte connecté pour un menu donné (RLS). */
export async function ownListForPlan(supabase: SupabaseClient, planId: string) {
  const { data } = await supabase
    .from("shopping_lists")
    .select("id, share_token, updated_at, shopping_list_items(ingredient_id, checked, removed, packs_override)")
    .eq("plan_id", planId)
    .maybeSingle();
  if (!data) return null;
  return {
    id: data.id as string,
    shareToken: (data.share_token as string | null) ?? null,
    updatedAt: data.updated_at as string,
    state: stateFromItems((data.shopping_list_items ?? []) as ItemRow[]),
  };
}

export type SharedList = {
  listId: string;
  updatedAt: string;
  input: GeneratorInput;
  meals: PlannedMeal[];
  overrides: PriceOverrides;
  state: ShoppingUserState;
  /** Code de parrainage du propriétaire (invitation à découvrir MealBudget). */
  referralCode: string | null;
};

const SLOT_RANK = ["petit-dejeuner", "dejeuner", "diner"];

/** Lecture d'une liste partagée par son jeton (client admin, côté serveur uniquement). */
export async function loadSharedList(admin: SupabaseClient, token: string): Promise<SharedList | null> {
  if (!SHARE_TOKEN.test(token)) return null;
  const { data } = await admin
    .from("shopping_lists")
    .select(
      "id, user_id, updated_at, weekly_plans!inner(input, planned_meals(day, slot, recipe_id, servings)), shopping_list_items(ingredient_id, checked, removed, packs_override)",
    )
    .eq("share_token", token)
    .maybeSingle();
  if (!data) return null;
  const plan = (Array.isArray(data.weekly_plans) ? data.weekly_plans[0] : data.weekly_plans) as {
    input: GeneratorInput;
    planned_meals: { day: number; slot: PlannedMeal["slot"]; recipe_id: string; servings: number }[];
  } | null;
  if (!plan) return null;
  const { data: prefs } = await admin.from("user_preferences").select("price_overrides").eq("user_id", data.user_id).maybeSingle();
  const overrides = priceOverridesSchema.safeParse(prefs?.price_overrides ?? {});
  const { data: ref } = await admin.from("referral_codes").select("code").eq("user_id", data.user_id).maybeSingle();
  const meals = [...plan.planned_meals]
    .sort((a, b) => a.day - b.day || SLOT_RANK.indexOf(a.slot) - SLOT_RANK.indexOf(b.slot))
    .map((m) => ({ day: m.day, slot: m.slot, recipeId: m.recipe_id, servings: m.servings }));
  return {
    listId: data.id as string,
    updatedAt: data.updated_at as string,
    input: plan.input,
    meals,
    overrides: overrides.success ? overrides.data : {},
    state: stateFromItems((data.shopping_list_items ?? []) as ItemRow[]),
    referralCode: (ref?.code as string | undefined) ?? null,
  };
}

/** État seul (polling), sans recharger le menu. */
export async function loadSharedState(admin: SupabaseClient, token: string) {
  if (!SHARE_TOKEN.test(token)) return null;
  const { data } = await admin
    .from("shopping_lists")
    .select("id, updated_at, shopping_list_items(ingredient_id, checked, removed, packs_override)")
    .eq("share_token", token)
    .maybeSingle();
  if (!data) return null;
  return {
    listId: data.id as string,
    updatedAt: data.updated_at as string,
    state: stateFromItems((data.shopping_list_items ?? []) as ItemRow[]),
  };
}
