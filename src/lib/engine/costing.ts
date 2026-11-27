import { getIngredient, getRecipe, ingredientKcal, unitPrice, packPrice } from "../catalog";
import type { GeneratorInput, PlannedMeal, PlanSummary, PriceOverrides } from "../domain/types";

export type MealCost = {
  recipeId: string;
  /** Coût d'une portion (au prorata des quantités utilisées). */
  costPerPortion: number;
  /** Coût du repas pour toutes les personnes. */
  totalCost: number;
  kcalPerPortion: number;
};

export type PlanCosts = {
  summary: PlanSummary;
  perMeal: MealCost[];
  /** Coût consommé par jour (0 = lundi). */
  perDay: number[];
  /** Quantités totales nécessaires par ingrédient (unité de base). */
  needs: Map<string, number>;
};

/** Un ingrédient est gratuit si l'utilisateur indique l'avoir déjà chez lui. */
export function isFree(ingredientId: string, input: Pick<GeneratorInput, "pantry">): boolean {
  return input.pantry.includes(ingredientId);
}

export function mealCost(
  recipeId: string,
  servings: number,
  input: Pick<GeneratorInput, "pantry">,
  overrides?: PriceOverrides,
): MealCost {
  const recipe = getRecipe(recipeId);
  let cost = 0;
  let kcal = 0;
  for (const ri of recipe.ingredients) {
    if (ri.optional) continue;
    const ing = getIngredient(ri.id);
    kcal += ingredientKcal(ing, ri.qty);
    if (!isFree(ri.id, input)) cost += ri.qty * unitPrice(ing, overrides);
  }
  return { recipeId, costPerPortion: cost, totalCost: cost * servings, kcalPerPortion: Math.round(kcal) };
}

export function packsFor(need: number, packSize: number): number {
  return need <= 1e-9 ? 0 : Math.ceil(need / packSize - 1e-6);
}

export function computePlanCosts(
  meals: PlannedMeal[],
  input: Pick<GeneratorInput, "pantry" | "budget">,
  overrides?: PriceOverrides,
): PlanCosts {
  const needs = new Map<string, number>();
  const perDay = [0, 0, 0, 0, 0, 0, 0];
  const perMeal: MealCost[] = [];
  let mealsTotal = 0;

  for (const m of meals) {
    const recipe = getRecipe(m.recipeId);
    for (const ri of recipe.ingredients) {
      if (ri.optional) continue;
      needs.set(ri.id, (needs.get(ri.id) ?? 0) + ri.qty * m.servings);
    }
    const mc = mealCost(m.recipeId, m.servings, input, overrides);
    perMeal.push(mc);
    perDay[m.day] += mc.totalCost;
    mealsTotal += mc.totalCost;
  }

  let shoppingTotal = 0;
  for (const [id, need] of needs) {
    if (isFree(id, input)) continue;
    const ing = getIngredient(id);
    shoppingTotal += packsFor(need, ing.pack.size) * packPrice(ing, overrides);
  }

  const summary: PlanSummary = {
    budget: input.budget,
    shoppingTotal: round2(shoppingTotal),
    mealsTotal: round2(mealsTotal),
    leftoverValue: round2(Math.max(0, shoppingTotal - mealsTotal)),
    mealCount: meals.length,
    overBudget: shoppingTotal > input.budget + 1e-6,
  };
  return { summary, perMeal, perDay, needs };
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
