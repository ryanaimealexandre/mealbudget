import { describe, expect, it } from "vitest";
import { RECIPES } from "../catalog";
import { DEFAULT_INPUT } from "../domain/schemas";
import type { Equipment, GeneratorInput, PlannedMeal } from "../domain/types";
import { generatePlan } from "./index";

const input = (over: Partial<GeneratorInput> = {}): GeneratorInput => ({ ...DEFAULT_INPUT, ...over });
const ALL: Equipment[] = ["plaques", "micro-ondes", "four", "air-fryer"];
const mains = (meals: PlannedMeal[]) => meals.filter((m) => m.slot !== "petit-dejeuner").map((m) => m.recipeId);

/**
 * Passe « variété » (menus générés par les utilisateurs) : deux générations successives
 * doivent proposer des plats plus variés, sans jamais sacrifier le budget ni le stock.
 */
describe("générateur : passe variété", () => {
  it("reste sous le budget quand le menu le plus économique y est", () => {
    for (const budget of [25, 30, 40]) {
      for (const seed of [3, 11, 27]) {
        const res = generatePlan(input({ budget, equipment: ALL, maxPrepMinutes: 45 }), { seed, variety: true, restarts: 5, iterations: 25 });
        expect(res.ok).toBe(true);
        if (res.ok) expect(res.summary.shoppingTotal, `budget ${budget}, graine ${seed}`).toBeLessThanOrEqual(budget * 0.97 + 1e-6);
      }
    }
  }, 30000);

  it("propose plus de plats différents d'une génération à l'autre", () => {
    const distinct = (variety: boolean) => {
      const seen = new Set<string>();
      for (const seed of [1, 2, 3, 4, 5, 6]) {
        const res = generatePlan(input({ budget: 35, equipment: ALL, maxPrepMinutes: 45 }), { seed, variety, restarts: 5, iterations: 25 });
        if (res.ok) for (const id of mains(res.meals)) seen.add(id);
      }
      return seen.size;
    };
    expect(distinct(true)).toBeGreaterThan(distinct(false));
  }, 30000);

  it("continue d'utiliser le stock de l'utilisateur", () => {
    const usedQty = (meals: PlannedMeal[], id: string) =>
      meals.reduce((sum, m) => {
        const ri = RECIPES.find((r) => r.id === m.recipeId)!.ingredients.find((x) => x.id === id && !x.optional);
        return sum + (ri ? ri.qty * m.servings : 0);
      }, 0);
    const stock = [
      { id: "courgettes", qty: 600 },
      { id: "champignons", qty: 500 },
    ];
    for (const seed of [1, 7, 42]) {
      const res = generatePlan(input({ stock }), { seed, variety: true, restarts: 5, iterations: 25 });
      expect(res.ok).toBe(true);
      if (!res.ok) continue;
      expect(usedQty(res.meals, "courgettes"), `courgettes, graine ${seed}`).toBeGreaterThanOrEqual(200);
      expect(usedQty(res.meals, "champignons"), `champignons, graine ${seed}`).toBeGreaterThanOrEqual(300);
    }
  }, 30000);
});
