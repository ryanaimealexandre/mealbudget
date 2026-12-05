import type { GeneratorInput, PlannedMeal, PriceOverrides } from "../domain/types";
import { buildContext, SLOT_KIND } from "./context";
import { PlanState } from "./state";

export type SavingSuggestion = {
  mealIndex: number;
  fromRecipeId: string;
  toRecipeId: string;
  /** Économie sur le panier (positive). */
  saving: number;
};

/**
 * Cherche les remplacements qui font le plus baisser le panier, en les
 * appliquant successivement (les économies sont donc cumulables).
 * Les contraintes de variété (pas plus de 2 fois le même plat, pas deux fois
 * le même jour) sont respectées.
 */
export function suggestSavings(
  meals: PlannedMeal[],
  input: GeneratorInput,
  overrides: PriceOverrides = {},
  max = 3,
  minSaving = 0.1,
): { suggestions: SavingSuggestion[]; total: number } {
  if (meals.length === 0) return { suggestions: [], total: 0 };
  const ctx = buildContext(input, overrides);
  const state = PlanState.fromMeals(ctx, meals, input.people);
  const suggestions: SavingSuggestion[] = [];
  const touched = new Set<number>();

  for (let k = 0; k < max; k++) {
    const base = state.shoppingCost;
    let best: { j: number; c: number; saving: number } | null = null;
    for (let j = 0; j < state.slots.length; j++) {
      if (touched.has(j)) continue;
      const current = state.assignment[j];
      for (const c of ctx.pools[SLOT_KIND[state.slots[j].slot]]) {
        if (c === current || !state.allowed(j, c)) continue;
        state.set(j, c);
        const saving = base - state.shoppingCost;
        if (saving > minSaving && (!best || saving > best.saving + 1e-9)) best = { j, c, saving };
      }
      state.set(j, current);
    }
    if (!best) break;
    const from = ctx.candidates[state.assignment[best.j]].recipe.id;
    state.set(best.j, best.c);
    touched.add(best.j);
    suggestions.push({
      mealIndex: state.slotMeal[best.j] ?? best.j,
      fromRecipeId: from,
      toRecipeId: ctx.candidates[best.c].recipe.id,
      saving: Math.round(best.saving * 100) / 100,
    });
  }
  const total = Math.round(suggestions.reduce((s, x) => s + x.saving, 0) * 100) / 100;
  return { suggestions, total };
}
