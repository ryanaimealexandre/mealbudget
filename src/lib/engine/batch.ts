import { getRecipe } from "../catalog";
import type { GeneratorInput, PlannedMeal } from "../domain/types";
import { recipeIngredientsFor } from "./context";
import { leftoverSourceIndex } from "./leftovers";

/**
 * Batch cooking du dimanche : à partir du menu de la semaine, on regroupe les
 * plats qui se conservent 2-3 jours au frais et qui sont mangés du lundi au
 * mercredi, puis on mutualise les préparations (légumes à couper, féculents à
 * cuire en une fois).
 */

/** Jours couverts par la session du dimanche (0 = lundi … 2 = mercredi). */
export const BATCH_LAST_DAY = 2;

/** Légumes à laver et couper à l'avance. */
const CHOP = new Set(["pommes-de-terre", "oignon", "ail", "carottes", "courgettes", "tomates", "poivrons", "champignons", "concombre"]);
/** Féculents à cuire en une seule fois. */
const STARCH = new Set(["pates", "riz", "semoule", "nouilles", "lentilles-corail", "lentilles-vertes"]);

export type BatchDish = {
  recipeId: string;
  /** Portions à cuisiner (tous les repas couverts). */
  portions: number;
  /** Jours où le plat est mangé (0 = lundi). */
  days: number[];
  minutes: number;
};

export type BatchItem = { id: string; qty: number };

export type BatchPlan = {
  /** Plats à cuisiner dimanche, du plus long au plus court. */
  session: BatchDish[];
  /** Plats du reste de la semaine, à préparer le jour même. */
  later: BatchDish[];
  chop: BatchItem[];
  starches: BatchItem[];
  /** Durée estimée de la session (minutes, arrondie à 5). */
  minutes: number;
  /** Repas de la semaine couverts par la session. */
  mealsCovered: number;
};

function group(meals: PlannedMeal[], indexes: number[]): BatchDish[] {
  const byRecipe = new Map<string, BatchDish>();
  for (const i of indexes) {
    const m = meals[i];
    const dish = byRecipe.get(m.recipeId) ?? { recipeId: m.recipeId, portions: 0, days: [], minutes: getRecipe(m.recipeId).prepMinutes };
    dish.portions += m.servings;
    if (!dish.days.includes(m.day)) dish.days.push(m.day);
    byRecipe.set(m.recipeId, dish);
  }
  return [...byRecipe.values()].map((d) => ({ ...d, days: d.days.sort((a, b) => a - b) }));
}

export function batchCookingPlan(meals: PlannedMeal[], input: GeneratorInput): BatchPlan {
  const plats = meals.map((m, i) => ({ m, i })).filter(({ m }) => m.slot !== "petit-dejeuner");
  const inSession = new Set<number>();
  for (const { m, i } of plats) {
    if (m.day <= BATCH_LAST_DAY && getRecipe(m.recipeId).mealPrep) inSession.add(i);
  }
  // Les restes d'un dîner préparé dimanche suivent ce dîner (même s'ils sont mangés jeudi).
  for (const { i } of plats) {
    const source = leftoverSourceIndex(meals, i, input);
    if (source >= 0 && inSession.has(source)) inSession.add(i);
  }

  const session = group(meals, [...inSession]).sort((a, b) => b.minutes - a.minutes || a.days[0] - b.days[0]);
  const laterIdx = plats.map(({ i }) => i).filter((i) => !inSession.has(i) && leftoverSourceIndex(meals, i, input) < 0);
  const later = group(meals, laterIdx).sort((a, b) => a.days[0] - b.days[0]);

  const chop = new Map<string, number>();
  const starches = new Map<string, number>();
  for (const dish of session) {
    for (const ri of recipeIngredientsFor(getRecipe(dish.recipeId), input)) {
      if (ri.optional) continue;
      const target = CHOP.has(ri.id) ? chop : STARCH.has(ri.id) ? starches : null;
      if (target) target.set(ri.id, (target.get(ri.id) ?? 0) + ri.qty * dish.portions);
    }
  }
  const toItems = (m: Map<string, number>) =>
    [...m.entries()].map(([id, qty]) => ({ id, qty: Math.round(qty) })).sort((a, b) => b.qty - a.qty);

  // Les cuissons se chevauchent : le plat le plus long + ~60 % des autres + 15 min de découpe.
  const raw = session.length === 0 ? 0 : session[0].minutes + session.slice(1).reduce((s, d) => s + d.minutes * 0.6, 0) + (chop.size > 0 ? 15 : 0);
  return {
    session,
    later,
    chop: toItems(chop),
    starches: toItems(starches),
    minutes: Math.ceil(raw / 5) * 5,
    mealsCovered: inSession.size,
  };
}
