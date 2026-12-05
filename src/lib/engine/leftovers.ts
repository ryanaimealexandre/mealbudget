import type { GeneratorInput, PlannedMeal } from "../domain/types";

/**
 * Restes du lendemain : le dîner est cuisiné en double, la 2e moitié sert de
 * déjeuner le lendemain (rien à cuisiner le midi). Un repas « reste » est
 * simplement le déjeuner du jour J+1 identique au dîner du jour J : aucun champ
 * supplémentaire n'est stocké, le lien se déduit du menu.
 */

/** Le mode restes s'applique-t-il à ce profil ? (il faut des déjeuners ET des dîners) */
export function leftoversEnabled(input: Pick<GeneratorInput, "leftovers" | "slots">): boolean {
  return Boolean(input.leftovers) && input.slots.includes("dejeuner") && input.slots.includes("diner");
}

function find(meals: PlannedMeal[], day: number, slot: PlannedMeal["slot"]): number {
  return meals.findIndex((m) => m.day === day && m.slot === slot);
}

/** Index du dîner dont le repas `index` est le reste (déjeuner du lendemain), ou -1. */
export function leftoverSourceIndex(meals: PlannedMeal[], index: number, input: Pick<GeneratorInput, "leftovers" | "slots">): number {
  const meal = meals[index];
  if (!meal || !leftoversEnabled(input) || meal.slot !== "dejeuner" || meal.day === 0) return -1;
  const source = find(meals, meal.day - 1, "diner");
  return source >= 0 && meals[source].recipeId === meal.recipeId ? source : -1;
}

/** Index du déjeuner du lendemain qui reprend les restes du dîner `index`, ou -1. */
export function leftoverTargetIndex(meals: PlannedMeal[], index: number, input: Pick<GeneratorInput, "leftovers" | "slots">): number {
  const meal = meals[index];
  if (!meal || !leftoversEnabled(input) || meal.slot !== "diner" || meal.day === 6) return -1;
  const target = find(meals, meal.day + 1, "dejeuner");
  return target >= 0 && meals[target].recipeId === meal.recipeId ? target : -1;
}

/**
 * Remplace un repas en gardant le lien dîner → restes : changer le dîner change
 * aussi le déjeuner du lendemain, et inversement.
 */
export function replaceMealLinked(
  meals: PlannedMeal[],
  mealIndex: number,
  recipeId: string,
  input?: Pick<GeneratorInput, "leftovers" | "slots">,
): PlannedMeal[] {
  const linked = new Set([mealIndex]);
  if (input) {
    const source = leftoverSourceIndex(meals, mealIndex, input);
    const target = leftoverTargetIndex(meals, mealIndex, input);
    if (source >= 0) linked.add(source);
    if (target >= 0) linked.add(target);
  }
  return meals.map((m, i) => (linked.has(i) ? { ...m, recipeId } : m));
}
