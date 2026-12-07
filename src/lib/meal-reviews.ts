import { currentWeekStart, todayIndex } from "./dates";
import type { PlannedMeal, WeeklyPlan } from "./domain/types";

/** Clé d'un repas planifié (sert à ne demander l'avis qu'une fois). */
export function mealKey(planId: string, meal: Pick<PlannedMeal, "day" | "slot">): string {
  return `${planId}:${meal.day}:${meal.slot}`;
}

/**
 * Repas d'hier (déjeuner et dîner) dont on n'a pas encore demandé l'avis.
 * Le lundi, « hier » est le dimanche du menu de la semaine précédente.
 */
export function mealsToReview(
  plans: WeeklyPlan[],
  reviews: Record<string, unknown>,
  now: Date = new Date(),
): { plan: WeeklyPlan; meal: PlannedMeal }[] {
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const week = currentWeekStart(yesterday);
  const day = todayIndex(yesterday);
  // Le menu le plus récent de cette semaine-là (les plans sont triés du plus récent au plus ancien).
  const plan = plans.find((p) => p.weekStart === week);
  if (!plan) return [];
  return plan.meals
    .filter((m) => m.day === day && m.slot !== "petit-dejeuner" && !(mealKey(plan.id, m) in reviews))
    .map((meal) => ({ plan, meal }));
}
