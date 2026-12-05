import { describe, expect, it } from "vitest";
import { DEFAULT_INPUT } from "../domain/schemas";
import type { GeneratorInput } from "../domain/types";
import { FRIDGE_MAX_MISSING, fridgeMatches } from "./fridge";

const input = (over: Partial<GeneratorInput> = {}): GeneratorInput => ({ ...DEFAULT_INPUT, ...over });

describe("vider mon frigo", () => {
  it("ne propose rien sans stock", () => {
    expect(fridgeMatches(input({ stock: [] }))).toEqual([]);
  });

  it("propose des recettes qui utilisent le stock, réalisables d'abord", () => {
    const matches = fridgeMatches(
      input({
        stock: [
          { id: "oeufs", qty: 6 },
          { id: "courgettes", qty: 600 },
          { id: "pates", qty: 500 },
        ],
      }),
    );
    expect(matches.length).toBeGreaterThan(0);
    for (const m of matches) {
      expect(m.used.length).toBeGreaterThan(0);
      expect(m.missing.length).toBeLessThanOrEqual(FRIDGE_MAX_MISSING);
      expect(m.missingCost).toBeGreaterThanOrEqual(0);
    }
    const missingCounts = matches.map((m) => m.missing.length);
    expect(missingCounts).toEqual([...missingCounts].sort((a, b) => a - b));
  });

  it("compte les quantités : un stock trop petit laisse un manque", () => {
    const full = fridgeMatches(input({ stock: [{ id: "pates", qty: 2000 }] }));
    const tiny = fridgeMatches(input({ stock: [{ id: "pates", qty: 10 }] }));
    const recipeId = full.find((m) => m.missing.length === 0)?.recipe.id;
    if (recipeId) {
      const same = tiny.find((m) => m.recipe.id === recipeId);
      if (same) expect(same.missing.some((x) => x.id === "pates")).toBe(true);
    }
  });

  it("respecte le régime et les exclusions", () => {
    const matches = fridgeMatches(
      input({ diet: "vegetarien", stock: [{ id: "oeufs", qty: 6 }, { id: "lardons", qty: 200 }] }),
    );
    for (const m of matches) {
      expect(m.used).not.toContain("lardons");
      expect(m.recipe.ingredients.filter((ri) => !ri.optional).map((ri) => ri.id)).not.toContain("lardons");
    }
  });
});
