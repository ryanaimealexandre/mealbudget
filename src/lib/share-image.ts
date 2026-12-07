import { isCustomRecipeId } from "./catalog/custom";
import type { WeeklyPlan } from "./domain/types";
import { planDays } from "./engine/generator";

/** Plat retenu pour chaque jour sur l'image : le dîner, sinon le déjeuner, sinon le petit-déjeuner. */
export function shareImageParams(plan: WeeklyPlan, locale: "fr" | "en"): URLSearchParams {
  const days = planDays(plan.input);
  const ids: string[] = [];
  for (let d = 0; d < days; d++) {
    // Les recettes perso restent privées : elles ne figurent pas sur l'image partagée.
    const ofDay = plan.meals.filter((m) => m.day === d && !isCustomRecipeId(m.recipeId));
    const pick = ofDay.find((m) => m.slot === "diner") ?? ofDay.find((m) => m.slot === "dejeuner") ?? ofDay[0];
    if (pick) ids.push(pick.recipeId);
  }
  return new URLSearchParams({
    r: ids.join(","),
    t: plan.summary.shoppingTotal.toFixed(2),
    b: String(plan.input.budget),
    p: String(plan.input.people),
    m: String(plan.meals.length),
    d: String(days),
    l: locale,
  });
}
