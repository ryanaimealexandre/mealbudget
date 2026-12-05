import { describe, expect, it } from "vitest";
import { DEFAULT_INPUT } from "../domain/schemas";
import type { GeneratorInput } from "../domain/types";
import { computePlanCosts, generatePlan, replaceMeal, suggestReplacements, suggestSavings } from "./index";
import { leftoverSourceIndex, leftoverTargetIndex } from "./leftovers";

const input = (over: Partial<GeneratorInput> = {}): GeneratorInput => ({ ...DEFAULT_INPUT, leftovers: true, ...over });

describe("restes du lendemain", () => {
  const params = input({ budget: 30 });
  const result = generatePlan(params, { seed: 7, restarts: 4, iterations: 20 });
  if (!result.ok) throw new Error(result.error);
  const meals = result.meals;

  it("garde 3 repas par jour, triés", () => {
    expect(meals).toHaveLength(21);
    for (let d = 0; d < 7; d++) expect(meals.filter((m) => m.day === d)).toHaveLength(3);
  });

  it("le déjeuner du mardi au dimanche reprend le dîner de la veille", () => {
    for (let d = 1; d < 7; d++) {
      const lunch = meals.findIndex((m) => m.day === d && m.slot === "dejeuner");
      const dinner = meals.findIndex((m) => m.day === d - 1 && m.slot === "diner");
      expect(meals[lunch].recipeId).toBe(meals[dinner].recipeId);
      expect(leftoverSourceIndex(meals, lunch, params)).toBe(dinner);
      expect(leftoverTargetIndex(meals, dinner, params)).toBe(lunch);
    }
    const mondayLunch = meals.findIndex((m) => m.day === 0 && m.slot === "dejeuner");
    expect(leftoverSourceIndex(meals, mondayLunch, params)).toBe(-1);
  });

  it("ne sert jamais deux fois le même plat le même jour", () => {
    for (let d = 0; d < 7; d++) {
      const plats = meals.filter((m) => m.day === d && m.slot !== "petit-dejeuner").map((m) => m.recipeId);
      expect(new Set(plats).size).toBe(plats.length);
    }
  });

  it("chaque plat n'est cuisiné qu'une fois dans la semaine", () => {
    const dinners = meals.filter((m) => m.slot === "diner").map((m) => m.recipeId);
    const mondayLunch = meals.find((m) => m.day === 0 && m.slot === "dejeuner")!.recipeId;
    const counts = new Map<string, number>();
    for (const id of [...dinners, mondayLunch]) counts.set(id, (counts.get(id) ?? 0) + 1);
    // Un plat « meal prep » peut revenir une fois de plus (3 portions max), jamais plus.
    for (const n of counts.values()) expect(n).toBeLessThanOrEqual(2);
  });

  it("remplacer le dîner remplace aussi les restes du lendemain", () => {
    const dinner = meals.findIndex((m) => m.day === 2 && m.slot === "diner");
    const options = suggestReplacements(meals, dinner, params);
    expect(options.length).toBeGreaterThan(0);
    const next = replaceMeal(meals, dinner, options[0].recipeId, params);
    const lunch = next.findIndex((m) => m.day === 3 && m.slot === "dejeuner");
    expect(next[dinner].recipeId).toBe(options[0].recipeId);
    expect(next[lunch].recipeId).toBe(options[0].recipeId);
    expect(next.filter((m, i) => m.recipeId !== meals[i].recipeId)).toHaveLength(2);
  });

  it("remplacer un déjeuner « restes » change le dîner de la veille", () => {
    const lunch = meals.findIndex((m) => m.day === 4 && m.slot === "dejeuner");
    const options = suggestReplacements(meals, lunch, params);
    expect(options.length).toBeGreaterThan(0);
    const next = replaceMeal(meals, lunch, options[0].recipeId, params);
    const dinner = next.findIndex((m) => m.day === 3 && m.slot === "diner");
    expect(next[dinner].recipeId).toBe(options[0].recipeId);
  });

  it("les économies proposées pointent vers de vrais repas", () => {
    const { suggestions } = suggestSavings(meals, params, {}, 3, 0);
    for (const s of suggestions) expect(meals[s.mealIndex].recipeId).toBe(s.fromRecipeId);
  });

  it("le coût du menu reste cohérent avec le résumé", () => {
    const costs = computePlanCosts(meals, params);
    expect(costs.summary.shoppingTotal).toBeCloseTo(result.summary.shoppingTotal, 2);
  });
});
