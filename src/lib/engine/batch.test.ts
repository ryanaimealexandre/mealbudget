import { describe, expect, it } from "vitest";
import { getRecipe, RECIPES } from "../catalog";
import { DEFAULT_INPUT } from "../domain/schemas";
import type { PlannedMeal } from "../domain/types";
import { batchCookingPlan } from "./batch";

const prep = RECIPES.filter((r) => r.kind === "plat" && r.mealPrep);
const quick = RECIPES.filter((r) => r.kind === "plat" && !r.mealPrep);

describe("batch cooking", () => {
  it("regroupe les plats « meal prep » du lundi au mercredi", () => {
    const meals: PlannedMeal[] = [
      { day: 0, slot: "dejeuner", recipeId: prep[0].id, servings: 2 },
      { day: 0, slot: "diner", recipeId: quick[0].id, servings: 2 },
      { day: 1, slot: "dejeuner", recipeId: prep[0].id, servings: 2 },
      { day: 2, slot: "diner", recipeId: prep[1].id, servings: 2 },
      { day: 4, slot: "diner", recipeId: prep[2].id, servings: 2 },
    ];
    const plan = batchCookingPlan(meals, { ...DEFAULT_INPUT, people: 2 });
    expect(plan.session.map((d) => d.recipeId).sort()).toEqual([prep[0].id, prep[1].id].sort());
    expect(plan.session.find((d) => d.recipeId === prep[0].id)).toMatchObject({ portions: 4, days: [0, 1] });
    expect(plan.later.map((d) => d.recipeId)).toEqual([quick[0].id, prep[2].id]);
    expect(plan.mealsCovered).toBe(3);
    // Trié du plus long au plus court.
    expect(plan.session[0].minutes).toBeGreaterThanOrEqual(plan.session[1].minutes);
    expect(plan.minutes).toBeGreaterThanOrEqual(plan.session[0].minutes);
    expect(plan.minutes % 5).toBe(0);
  });

  it("additionne les légumes et féculents des plats de la session", () => {
    const r = prep.find((x) => x.ingredients.some((i) => i.id === "oignon"))!;
    const meals: PlannedMeal[] = [{ day: 0, slot: "diner", recipeId: r.id, servings: 3 }];
    const plan = batchCookingPlan(meals, DEFAULT_INPUT);
    const onion = getRecipe(r.id).ingredients.find((i) => i.id === "oignon")!;
    expect(plan.chop.find((c) => c.id === "oignon")?.qty).toBe(Math.round(onion.qty * 3));
  });

  it("les restes d'un dîner préparé dimanche suivent ce dîner", () => {
    const meals: PlannedMeal[] = [
      { day: 2, slot: "diner", recipeId: prep[0].id, servings: 1 },
      { day: 3, slot: "dejeuner", recipeId: prep[0].id, servings: 1 },
    ];
    const plan = batchCookingPlan(meals, { ...DEFAULT_INPUT, leftovers: true });
    expect(plan.session).toEqual([expect.objectContaining({ recipeId: prep[0].id, portions: 2, days: [2, 3] })]);
    expect(plan.later).toEqual([]);
  });

  it("menu sans plat à préparer à l'avance : session vide", () => {
    const meals: PlannedMeal[] = [{ day: 0, slot: "diner", recipeId: quick[0].id, servings: 1 }];
    const plan = batchCookingPlan(meals, DEFAULT_INPUT);
    expect(plan.session).toEqual([]);
    expect(plan.minutes).toBe(0);
  });
});
