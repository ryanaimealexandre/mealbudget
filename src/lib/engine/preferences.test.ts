import { describe, expect, it } from "vitest";
import { getIngredient, RECIPES } from "../catalog";
import { householdPortions, householdServings } from "../domain/household";
import { DEFAULT_INPUT, generatorInputSchema } from "../domain/schemas";
import type { GeneratorInput } from "../domain/types";
import { generatePlan, recipeMatchesInput } from "./index";

const input = (over: Partial<GeneratorInput> = {}): GeneratorInput => ({ ...DEFAULT_INPUT, ...over });
const run = (i: GeneratorInput, seed = 3) => {
  const r = generatePlan(i, { seed, restarts: 4, iterations: 20 });
  if (!r.ok) throw new Error(r.error);
  return r.meals;
};

describe("recettes aimées / refusées", () => {
  it("ne propose jamais une recette refusée", () => {
    const base = run(input({ budget: 30 }));
    const refused = [...new Set(base.map((m) => m.recipeId))].slice(0, 4);
    const meals = run(input({ budget: 30, dislikedRecipes: refused }));
    expect(meals.some((m) => refused.includes(m.recipeId))).toBe(false);
  });

  it("place plus souvent les recettes aimées", () => {
    const plats = RECIPES.filter((r) => r.kind === "plat" && recipeMatchesInput(r, input())).map((r) => r.id);
    // Des plats que le menu le plus économique ne place pas déjà au maximum de répétitions
    // (sinon le bonus « aimé » ne peut rien ajouter).
    const liked = plats.slice(-8);
    let withLikes = 0;
    let without = 0;
    for (const seed of [1, 2, 3]) {
      without += run(input({ budget: 35 }), seed).filter((m) => liked.includes(m.recipeId)).length;
      withLikes += run(input({ budget: 35, likedRecipes: liked }), seed).filter((m) => liked.includes(m.recipeId)).length;
    }
    expect(withLikes).toBeGreaterThan(without);
  });
});

describe("menu court (fin de mois)", () => {
  it("ne remplit que les jours demandés", () => {
    const meals = run(input({ budget: 10, days: 4 }));
    expect(meals).toHaveLength(12);
    expect(Math.max(...meals.map((m) => m.day))).toBe(3);
  });

  it("garde les restes du lendemain dans la limite des jours", () => {
    const meals = run(input({ budget: 12, days: 3, leftovers: true }));
    expect(meals).toHaveLength(9);
    expect(meals.every((m) => m.day < 3)).toBe(true);
  });
});

describe("mode famille", () => {
  it("calcule les portions du foyer", () => {
    const members = [
      { kind: "adulte" as const, allergens: [] },
      { kind: "adulte" as const, allergens: [] },
      { kind: "enfant" as const, allergens: [] },
      { kind: "petit" as const, allergens: [] },
    ];
    expect(householdPortions(members)).toBe(3.25);
    expect(householdServings(members)).toBe(4);
    expect(householdServings([{ kind: "petit", allergens: [] }])).toBe(1);
  });

  it("respecte les allergies de chaque membre", () => {
    const i = input({ budget: 45, people: 3, members: [
      { kind: "adulte", allergens: [] },
      { kind: "enfant", allergens: ["oeuf", "lactose"] },
      { kind: "adulte", allergens: [] },
    ] });
    expect(generatorInputSchema.safeParse(i).success).toBe(true);
    const meals = run(i);
    for (const m of meals) {
      const recipe = RECIPES.find((r) => r.id === m.recipeId)!;
      for (const ri of recipe.ingredients.filter((x) => !x.optional)) {
        const a = getIngredient(ri.id).allergens;
        expect(a.includes("oeuf") || a.includes("lactose")).toBe(false);
      }
    }
  });
});
