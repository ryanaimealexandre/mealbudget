import { recipeFacts } from "../catalog";
import type { GeneratorInput, PlannedMeal, PriceOverrides } from "../domain/types";
import { buildContext, SLOT_KIND } from "./context";
import { replaceMealLinked } from "./leftovers";
import { mealCost } from "./costing";
import { PlanState, wantsCold } from "./state";

export type ReplacementReason = "moins-chere" | "plus-rapide" | "plus-simple";

export type ReplacementOption = {
  reason: ReplacementReason;
  recipeId: string;
  /** Variation du montant du panier de la semaine si on choisit cette option. */
  shoppingDelta: number;
  prepMinutes: number;
  ingredientCount: number;
  difficulty: 1 | 2 | 3;
  costPerPortion: number;
  kcalPerPortion: number;
};

type Scored = Omit<ReplacementOption, "reason"> & { simplicity: number; matchesTemperature: boolean };

/**
 * Propose jusqu'à 3 alternatives pour le repas `mealIndex` :
 *  - la moins chère (impact réel sur le panier, en tenant compte des produits déjà achetés),
 *  - la plus rapide,
 *  - la plus simple (moins d'ingrédients, difficulté plus faible).
 */
export function suggestReplacements(
  meals: PlannedMeal[],
  mealIndex: number,
  input: GeneratorInput,
  overrides: PriceOverrides = {},
): ReplacementOption[] {
  const target = meals[mealIndex];
  if (!target) return [];
  const ctx = buildContext(input, overrides);
  const state = PlanState.fromMeals(ctx, meals, input.people);
  const baseCost = state.shoppingCost;
  // Un déjeuner « restes » se remplace en changeant le dîner de la veille.
  const slotIndex = state.mealSlot[mealIndex] ?? mealIndex;
  const current = state.assignment[slotIndex];
  const kind = SLOT_KIND[target.slot];
  const cold = wantsCold(input, target.slot);

  const scored: Scored[] = [];
  for (const c of ctx.pools[kind]) {
    if (c === current || !state.allowed(slotIndex, c)) continue;
    state.set(slotIndex, c);
    const recipe = ctx.candidates[c].recipe;
    const facts = recipeFacts(recipe, overrides);
    // Coût par portion hors produits que l'utilisateur possède déjà (cohérent avec le planning).
    const cost = mealCost(recipe.id, 1, input, overrides);
    scored.push({
      recipeId: recipe.id,
      shoppingDelta: Math.round((state.shoppingCost - baseCost) * 100) / 100,
      prepMinutes: recipe.prepMinutes,
      ingredientCount: facts.ingredientCount,
      difficulty: recipe.difficulty,
      costPerPortion: cost.costPerPortion,
      kcalPerPortion: cost.kcalPerPortion,
      simplicity: facts.ingredientCount + recipe.difficulty * 2 + recipe.steps.length * 0.5,
      matchesTemperature: cold === null || kind !== "plat" || Boolean(recipe.cold) === cold,
    });
  }
  state.set(slotIndex, current);

  // On propose en priorité des plats qui respectent la préférence chaud / froid.
  const matching = scored.filter((s) => s.matchesTemperature);
  const pool = matching.length >= 3 ? matching : scored;

  const picked = new Set<string>();
  const options: ReplacementOption[] = [];
  const take = (reason: ReplacementReason, compare: (a: Scored, b: Scored) => number) => {
    const best = pool.filter((s) => !picked.has(s.recipeId)).sort(compare)[0];
    if (!best) return;
    picked.add(best.recipeId);
    const { simplicity: _simplicity, matchesTemperature: _matches, ...rest } = best;
    void _simplicity;
    void _matches;
    options.push({ reason, ...rest });
  };

  take("moins-chere", (a, b) => a.shoppingDelta - b.shoppingDelta || a.costPerPortion - b.costPerPortion);
  take("plus-rapide", (a, b) => a.prepMinutes - b.prepMinutes || a.shoppingDelta - b.shoppingDelta);
  take("plus-simple", (a, b) => a.simplicity - b.simplicity || a.shoppingDelta - b.shoppingDelta);
  return options;
}

/** Remplace un repas (et ses restes du lendemain, ou le dîner dont il est le reste). */
export function replaceMeal(
  meals: PlannedMeal[],
  mealIndex: number,
  recipeId: string,
  input?: Pick<GeneratorInput, "leftovers" | "slots">,
): PlannedMeal[] {
  return replaceMealLinked(meals, mealIndex, recipeId, input);
}
