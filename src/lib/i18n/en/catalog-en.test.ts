import { describe, expect, it } from "vitest";
import { INGREDIENTS, RECIPES } from "../../catalog";
import { INGREDIENTS_EN, RECIPES_EN } from "./catalog-en";

describe("English catalogue", () => {
  it("translates every ingredient", () => {
    for (const i of INGREDIENTS) {
      expect(INGREDIENTS_EN[i.id]?.name, i.id).toBeTruthy();
      expect(INGREDIENTS_EN[i.id]?.pack, i.id).toBeTruthy();
      if (i.pieceLabel) expect(INGREDIENTS_EN[i.id]?.piece, `${i.id} (pièces)`).toBeTruthy();
    }
  });

  it("translates every recipe with the same number of steps", () => {
    for (const r of RECIPES) {
      const en = RECIPES_EN[r.id];
      expect(en, r.id).toBeTruthy();
      expect(en.steps.length, `${r.id} : étapes`).toBe(r.steps.length);
      expect(Boolean(en.tips), `${r.id} : astuce`).toBe(Boolean(r.tips));
    }
    expect(Object.keys(RECIPES_EN).length).toBe(RECIPES.length);
  });

  it("uses unique, URL-safe English slugs", () => {
    const slugs = Object.values(RECIPES_EN).map((r) => r.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
});
