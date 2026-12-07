import { describe, expect, it } from "vitest";
import { findRecipe, getRecipe, recipeFacts } from "../catalog";
import { customRecipeSchema, DEFAULT_INPUT, generatorInputSchema, replaceRequestSchema } from "../domain/schemas";
import type { GeneratorInput, Recipe } from "../domain/types";
import { buildShoppingList } from "./shopping";
import { generatePlan } from "./index";

/** Recette perso volontairement très économique : le générateur doit la choisir. */
const PERSO: Recipe = {
  id: "perso-abcdef1234",
  slug: "perso-abcdef1234",
  name: "Pâtes de mamie",
  description: "",
  kind: "plat",
  emoji: "🍝",
  hue: 30,
  prepMinutes: 15,
  difficulty: 1,
  equipment: ["plaques"],
  ingredients: [
    { id: "pates", qty: 120 },
    { id: "oeufs", qty: 1 },
  ],
  steps: ["Cuire les pâtes.", "Ajouter l'œuf."],
  custom: true,
};

const input = (over: Partial<GeneratorInput> = {}): GeneratorInput => ({ ...DEFAULT_INPUT, ...over });

describe("Mes recettes", () => {
  it("le schéma accepte une recette perso valide et refuse un ingrédient inconnu", () => {
    expect(customRecipeSchema.safeParse(PERSO).success).toBe(true);
    const bad = { ...PERSO, ingredients: [{ id: "licorne", qty: 1 }] };
    expect(customRecipeSchema.safeParse(bad).success).toBe(false);
    expect(generatorInputSchema.safeParse(input({ customRecipes: [PERSO] })).success).toBe(true);
  });

  it("calcule prix et calories comme pour le catalogue", () => {
    const facts = recipeFacts(PERSO);
    expect(facts.costPerPortion).toBeGreaterThan(0);
    expect(facts.kcalPerPortion).toBeGreaterThan(300);
    expect(facts.allergens).toContain("oeuf");
  });

  it("le générateur peut placer une recette perso dans le menu", () => {
    const res = generatePlan(input({ budget: 15, customRecipes: [PERSO] }), { seed: 4, restarts: 3, iterations: 20 });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.meals.some((m) => m.recipeId === PERSO.id)).toBe(true);
    // La recette est retrouvée ensuite (liste de courses, fiches).
    expect(getRecipe(PERSO.id).name).toBe(PERSO.name);
    const list = buildShoppingList(res.meals, input({ customRecipes: [PERSO] }));
    expect(list.items.some((i) => i.ingredientId === "pates")).toBe(true);
  });

  it("respecte les contraintes : allergie aux œufs = recette perso exclue", () => {
    const res = generatePlan(input({ budget: 15, allergens: ["oeuf"], customRecipes: [PERSO] }), { seed: 4, restarts: 2, iterations: 15 });
    if (res.ok) expect(res.meals.some((m) => m.recipeId === PERSO.id)).toBe(false);
  });

  it("un remplacement ne peut pas référencer une recette perso absente du menu", () => {
    const meals = [{ day: 0, slot: "diner" as const, recipeId: "perso-zzzzzzzzzz", servings: 1 }];
    const ok = replaceRequestSchema.safeParse({ input: input(), meals, target: { day: 0, slot: "diner" } });
    expect(ok.success).toBe(false);
    expect(findRecipe("perso-zzzzzzzzzz")).toBeUndefined();
  });
});
