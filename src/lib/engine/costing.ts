import { getIngredient, getRecipe, ingredientKcal, registerCustomRecipes, unitPrice, packPrice } from "../catalog";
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

type OwnedInput = Pick<GeneratorInput, "pantry" | "stock">;

/** Un basique de placard (sel, huile…) : considéré comme disponible en quantité illimitée. */
export function isFree(ingredientId: string, input: Pick<GeneratorInput, "pantry">): boolean {
  return input.pantry.includes(ingredientId);
}

/**
 * Quantité déjà disponible chez l'utilisateur (unité de base) :
 * illimitée pour un basique de placard, sinon la quantité saisie dans son stock.
 */
export function ownedQuantity(ingredientId: string, input: OwnedInput): number {
  if (isFree(ingredientId, input)) return Infinity;
  let qty = 0;
  for (const s of input.stock ?? []) if (s.id === ingredientId) qty += s.qty;
  return qty;
}

/**
 * Coût d'un repas. `coverage(id)` = part (0 à 1) de l'ingrédient déjà possédée :
 * cette part ne coûte rien. Par défaut, seuls les basiques de placard sont gratuits.
 */
export function mealCost(
  recipeId: string,
  servings: number,
  input: OwnedInput,
  overrides?: PriceOverrides,
  coverage?: (ingredientId: string) => number,
): MealCost {
  const recipe = getRecipe(recipeId);
  let cost = 0;
  let kcal = 0;
  for (const ri of recipe.ingredients) {
    if (ri.optional) continue;
    const ing = getIngredient(ri.id);
    kcal += ingredientKcal(ing, ri.qty);
    const covered = coverage ? coverage(ri.id) : isFree(ri.id, input) ? 1 : 0;
    cost += ri.qty * unitPrice(ing, overrides) * (1 - covered);
  }
  return { recipeId, costPerPortion: cost, totalCost: cost * servings, kcalPerPortion: Math.round(kcal) };
}

export function packsFor(need: number, packSize: number): number {
  return need <= 1e-9 ? 0 : Math.ceil(need / packSize - 1e-6);
}

/** Quantité à acheter une fois déduit ce que l'utilisateur possède déjà. */
export function quantityToBuy(need: number, owned: number): number {
  return Math.max(0, need - owned);
}

export function computePlanCosts(
  meals: PlannedMeal[],
  input: Pick<GeneratorInput, "pantry" | "budget"> & Partial<Pick<GeneratorInput, "stock" | "customRecipes">>,
  overrides?: PriceOverrides,
): PlanCosts {
  registerCustomRecipes(input.customRecipes);
  const needs = new Map<string, number>();
  for (const m of meals) {
    for (const ri of getRecipe(m.recipeId).ingredients) {
      if (ri.optional) continue;
      needs.set(ri.id, (needs.get(ri.id) ?? 0) + ri.qty * m.servings);
    }
  }

  // Part de chaque ingrédient couverte par le stock (répartie sur tous les repas qui l'utilisent).
  const coverageCache = new Map<string, number>();
  const coverage = (id: string) => {
    let c = coverageCache.get(id);
    if (c === undefined) {
      const owned = ownedQuantity(id, input);
      const need = needs.get(id) ?? 0;
      c = owned === Infinity ? 1 : need <= 0 ? 0 : Math.min(1, owned / need);
      coverageCache.set(id, c);
    }
    return c;
  };

  const perDay = [0, 0, 0, 0, 0, 0, 0];
  const perMeal: MealCost[] = [];
  let mealsTotal = 0;
  for (const m of meals) {
    const mc = mealCost(m.recipeId, m.servings, input, overrides, coverage);
    perMeal.push(mc);
    perDay[m.day] += mc.totalCost;
    mealsTotal += mc.totalCost;
  }

  let shoppingTotal = 0;
  for (const [id, need] of needs) {
    const ing = getIngredient(id);
    shoppingTotal += packsFor(quantityToBuy(need, ownedQuantity(id, input)), ing.pack.size) * packPrice(ing, overrides);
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
