import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { startOfWeek } from "../dates";
import type { GeneratorInput, PlannedMeal, PlanSummary, PriceOverrides, WeeklyPlan } from "../domain/types";
import { mealsUseKnownRecipes, priceOverridesSchema } from "../domain/schemas";
import { buildShoppingList, type ShoppingUserState } from "../engine/shopping";

/**
 * Couche d'accès aux données (Supabase). Toutes les requêtes passent par le
 * client lié à la session : la sécurité est garantie par les politiques RLS
 * (chaque utilisateur ne voit et ne modifie que ses propres lignes).
 */

type PlanRow = {
  id: string;
  created_at: string;
  week_start: string;
  input: GeneratorInput;
  seed: number;
  budget: number;
  shopping_total: number;
  meals_total: number;
  actual_spent: number | null;
  planned_meals: { day: number; slot: PlannedMeal["slot"]; recipe_id: string; servings: number }[];
  shopping_lists:
    | { shopping_list_items: { ingredient_id: string; checked: boolean; removed: boolean; packs_override: number | null }[] }[]
    | { shopping_list_items: { ingredient_id: string; checked: boolean; removed: boolean; packs_override: number | null }[] }
    | null;
};

export type RemotePlan = WeeklyPlan & { shopping: ShoppingUserState };

const SLOT_RANK = ["petit-dejeuner", "dejeuner", "diner"];

function weekStartISO(): string {
  return startOfWeek(new Date()).toISOString();
}

export type UsageKind = "generation" | "replacement";

/**
 * Nombre d'actions de ce type depuis lundi. Le journal `usage_events` est en
 * insertion seule (RLS) : supprimer un menu ne remet pas le compteur à zéro.
 */
export async function countUsageThisWeek(supabase: SupabaseClient, userId: string, kind: UsageKind): Promise<number> {
  const { count } = await supabase
    .from("usage_events")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("kind", kind)
    .gte("created_at", weekStartISO());
  return count ?? 0;
}

export async function recordUsage(supabase: SupabaseClient, userId: string, kind: UsageKind): Promise<void> {
  await supabase.from("usage_events").insert({ user_id: userId, kind });
}

export async function insertPlan(
  supabase: SupabaseClient,
  userId: string,
  plan: { weekStart: string; input: GeneratorInput; seed: number; meals: PlannedMeal[]; summary: PlanSummary },
  overrides: PriceOverrides = {},
): Promise<string | null> {
  const { data, error } = await supabase
    .from("weekly_plans")
    .insert({
      user_id: userId,
      week_start: plan.weekStart,
      input: plan.input,
      seed: plan.seed,
      budget: plan.input.budget,
      people: plan.input.people,
      shopping_total: plan.summary.shoppingTotal,
      meals_total: plan.summary.mealsTotal,
    })
    .select("id")
    .single();
  if (error || !data) return null;
  const planId = data.id as string;
  await replaceMeals(supabase, userId, planId, plan.meals);
  await rebuildShoppingList(supabase, userId, planId, plan.input, plan.meals, overrides);
  return planId;
}

async function replaceMeals(supabase: SupabaseClient, userId: string, planId: string, meals: PlannedMeal[]) {
  await supabase.from("planned_meals").delete().eq("plan_id", planId);
  await supabase.from("planned_meals").insert(
    meals.map((m) => ({
      plan_id: planId,
      user_id: userId,
      day: m.day,
      slot: m.slot,
      recipe_id: m.recipeId,
      servings: m.servings,
    })),
  );
}

async function rebuildShoppingList(
  supabase: SupabaseClient,
  userId: string,
  planId: string,
  input: GeneratorInput,
  meals: PlannedMeal[],
  overrides: PriceOverrides,
) {
  const list = buildShoppingList(meals, input, overrides);
  const { data: existing } = await supabase.from("shopping_lists").select("id").eq("plan_id", planId).maybeSingle();
  let listId = existing?.id as string | undefined;
  if (!listId) {
    const { data } = await supabase
      .from("shopping_lists")
      .insert({ plan_id: planId, user_id: userId })
      .select("id")
      .single();
    listId = data?.id as string | undefined;
  }
  if (!listId) return;
  // On conserve l'état saisi (coché, retiré, quantité) des produits toujours présents.
  const { data: previous } = await supabase
    .from("shopping_list_items")
    .select("ingredient_id, checked, removed, packs_override")
    .eq("list_id", listId);
  const kept = new Map((previous ?? []).map((row) => [row.ingredient_id as string, row]));
  await supabase.from("shopping_list_items").delete().eq("list_id", listId);
  if (list.items.length > 0) {
    await supabase.from("shopping_list_items").insert(
      list.items.map((i) => ({
        list_id: listId,
        user_id: userId,
        ingredient_id: i.ingredientId,
        needed_qty: i.needed,
        packs: i.packs,
        pack_price: i.packPrice,
        checked: Boolean(kept.get(i.ingredientId)?.checked),
        removed: Boolean(kept.get(i.ingredientId)?.removed),
        packs_override: kept.get(i.ingredientId)?.packs_override ?? null,
      })),
    );
  }
}

export async function updatePlanMeals(
  supabase: SupabaseClient,
  userId: string,
  planId: string,
  meals: PlannedMeal[],
  summary: PlanSummary,
): Promise<boolean> {
  const { data } = await supabase.from("weekly_plans").select("id, input").eq("id", planId).maybeSingle();
  if (!data) return false;
  // Une recette perso doit être jointe au menu enregistré (input.customRecipes).
  if (!mealsUseKnownRecipes(meals, data.input as GeneratorInput)) return false;
  await supabase
    .from("weekly_plans")
    .update({ shopping_total: summary.shoppingTotal, meals_total: summary.mealsTotal })
    .eq("id", planId);
  await replaceMeals(supabase, userId, planId, meals);
  // Les prix personnalisés de l'utilisateur s'appliquent aussi à la liste reconstruite.
  const { data: prefs } = await supabase
    .from("user_preferences")
    .select("price_overrides")
    .eq("user_id", userId)
    .maybeSingle();
  const overrides = priceOverridesSchema.safeParse(prefs?.price_overrides);
  await rebuildShoppingList(supabase, userId, planId, data.input as GeneratorInput, meals, overrides.success ? overrides.data : {});
  return true;
}

export async function deletePlan(supabase: SupabaseClient, planId: string): Promise<boolean> {
  const { error } = await supabase.from("weekly_plans").delete().eq("id", planId);
  return !error;
}

export async function saveShoppingState(
  supabase: SupabaseClient,
  planId: string,
  state: ShoppingUserState,
): Promise<boolean> {
  const { data: list } = await supabase.from("shopping_lists").select("id").eq("plan_id", planId).maybeSingle();
  if (!list) return false;
  const { data: items } = await supabase
    .from("shopping_list_items")
    .select("id, ingredient_id")
    .eq("list_id", list.id);
  await Promise.all(
    (items ?? []).map((item) =>
      supabase
        .from("shopping_list_items")
        .update({
          checked: Boolean(state.checked[item.ingredient_id]),
          removed: Boolean(state.removed[item.ingredient_id]),
          packs_override: state.packs[item.ingredient_id] ?? null,
        })
        .eq("id", item.id),
    ),
  );
  await supabase.from("shopping_lists").update({ updated_at: new Date().toISOString() }).eq("id", list.id);
  return true;
}

export async function listPlans(supabase: SupabaseClient, limit: number): Promise<RemotePlan[]> {
  const { data } = await supabase
    .from("weekly_plans")
    .select(
      "id, created_at, week_start, input, seed, budget, shopping_total, meals_total, actual_spent, planned_meals(day, slot, recipe_id, servings), shopping_lists(shopping_list_items(ingredient_id, checked, removed, packs_override))",
    )
    .order("created_at", { ascending: false })
    .limit(Number.isFinite(limit) ? limit : 520);

  return ((data ?? []) as PlanRow[]).map((row) => {
    const meals = [...row.planned_meals]
      .sort((a, b) => a.day - b.day || SLOT_RANK.indexOf(a.slot) - SLOT_RANK.indexOf(b.slot))
      .map((m) => ({ day: m.day, slot: m.slot, recipeId: m.recipe_id, servings: m.servings }));
    const shoppingTotal = Number(row.shopping_total);
    const mealsTotal = Number(row.meals_total);
    const lists = Array.isArray(row.shopping_lists) ? row.shopping_lists : row.shopping_lists ? [row.shopping_lists] : [];
    const shopping: ShoppingUserState = { checked: {}, packs: {}, removed: {} };
    for (const item of lists[0]?.shopping_list_items ?? []) {
      if (item.checked) shopping.checked[item.ingredient_id] = true;
      if (item.removed) shopping.removed[item.ingredient_id] = true;
      if (item.packs_override !== null) shopping.packs[item.ingredient_id] = item.packs_override;
    }
    return {
      shopping,
      id: `remote-${row.id}`,
      remoteId: row.id,
      actualSpent: row.actual_spent === null ? null : Number(row.actual_spent),
      createdAt: row.created_at,
      weekStart: row.week_start,
      input: row.input,
      seed: row.seed,
      meals,
      summary: {
        budget: Number(row.budget),
        shoppingTotal,
        mealsTotal,
        leftoverValue: Math.max(0, Math.round((shoppingTotal - mealsTotal) * 100) / 100),
        mealCount: meals.length,
        overBudget: shoppingTotal > Number(row.budget),
      },
    };
  });
}
