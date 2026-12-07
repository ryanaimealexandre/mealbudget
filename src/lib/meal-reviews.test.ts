import { describe, expect, it } from "vitest";
import { DEFAULT_INPUT } from "./domain/schemas";
import type { WeeklyPlan } from "./domain/types";
import { mealKey, mealsToReview } from "./meal-reviews";

const plan = (id: string, weekStart: string): WeeklyPlan => ({
  id,
  createdAt: "2026-12-01T10:00:00Z",
  weekStart,
  input: DEFAULT_INPUT,
  seed: 1,
  meals: [
    { day: 1, slot: "petit-dejeuner", recipeId: "porridge", servings: 1 },
    { day: 1, slot: "dejeuner", recipeId: "pates-sauce-tomate", servings: 1 },
    { day: 1, slot: "diner", recipeId: "omelette", servings: 1 },
    { day: 6, slot: "diner", recipeId: "taboule", servings: 1 },
  ],
  summary: {} as WeeklyPlan["summary"],
});

describe("avis après le repas", () => {
  it("propose les plats d'hier (sans le petit-déjeuner)", () => {
    // Mercredi 9 décembre 2026 → hier = mardi (jour 1) de la semaine du 7.
    const res = mealsToReview([plan("a", "2026-12-07")], {}, new Date(2026, 11, 9, 12));
    expect(res.map((r) => r.meal.recipeId)).toEqual(["pates-sauce-tomate", "omelette"]);
  });

  it("le lundi, regarde le dimanche du menu précédent", () => {
    const res = mealsToReview([plan("b", "2026-12-14"), plan("a", "2026-12-07")], {}, new Date(2026, 11, 14, 9));
    expect(res.map((r) => r.meal.recipeId)).toEqual(["taboule"]);
  });

  it("ne redemande pas un avis déjà donné", () => {
    const p = plan("a", "2026-12-07");
    const reviews = { [mealKey("a", p.meals[1])]: "up" };
    const res = mealsToReview([p], reviews, new Date(2026, 11, 9, 12));
    expect(res.map((r) => r.meal.recipeId)).toEqual(["omelette"]);
  });
});
