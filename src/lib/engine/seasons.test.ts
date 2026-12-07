import { describe, expect, it } from "vitest";
import { getRecipe } from "../catalog";
import { isInSeason, isSeasonalRecipe, recipeSeason } from "../catalog/seasons";
import { DEFAULT_INPUT } from "../domain/schemas";
import type { Equipment, GeneratorInput } from "../domain/types";
import { generatePlan } from "./index";

const ALL: Equipment[] = ["plaques", "micro-ondes", "four", "air-fryer"];
const input = (over: Partial<GeneratorInput> = {}): GeneratorInput => ({ ...DEFAULT_INPUT, equipment: ALL, maxPrepMinutes: 45, ...over });

/** Nombre de repas contenant des produits hors saison, sur plusieurs générations. */
function outOfSeasonMeals(month: number | undefined, seasonMonth: number) {
  let n = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const res = generatePlan(input({ budget: 40, temperature: "froid", month }), { seed, variety: true, restarts: 4, iterations: 20 });
    if (!res.ok) continue;
    for (const m of res.meals) if (recipeSeason(getRecipe(m.recipeId), seasonMonth).outOfSeason.length) n++;
  }
  return n;
}

describe("fruits et légumes de saison", () => {
  it("connaît la saison des produits", () => {
    expect(isInSeason("tomates", 7)).toBe(true);
    expect(isInSeason("tomates", 12)).toBe(false);
    expect(isInSeason("pommes-de-terre", 12)).toBe(false); // neutre : pas de saison marquée
  });

  it("le badge « de saison » exige au moins un produit de saison et aucun hors saison", () => {
    const tomato = { ingredients: [{ id: "tomates", qty: 100 }, { id: "pates", qty: 100 }] };
    expect(isSeasonalRecipe(tomato, 8)).toBe(true);
    expect(isSeasonalRecipe(tomato, 1)).toBe(false);
    expect(isSeasonalRecipe({ ingredients: [{ id: "pates", qty: 100 }] }, 8)).toBe(false);
  });

  it("en décembre, le générateur évite les légumes d'été", () => {
    const without = outOfSeasonMeals(undefined, 12);
    const withSeason = outOfSeasonMeals(12, 12);
    expect(withSeason).toBeLessThan(without);
  }, 30000);
});
