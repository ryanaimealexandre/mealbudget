import { describe, expect, it } from "vitest";
import { getRecipe } from "./catalog";
import { recipeCost } from "./recipe-cost";

describe("coût d'une recette", () => {
  const curry = getRecipe("curry-pois-chiches");

  it("distingue le prorata et les courses à faire pour la recette seule", () => {
    const c = recipeCost(curry, 1);
    expect(c.prorata).toBeCloseTo(1.15, 2);
    // Pois chiches, épinards, coco, tomates, oignons, curry, riz achetés en entier ; huile et sel au placard.
    expect(c.basket).toBeCloseTo(0.79 + 1.79 + 1.19 + 0.69 + 1.39 + 1.29 + 1.59, 2);
    expect(c.pantryUsed).toEqual(expect.arrayContaining(["huile", "sel"]));
    expect(c.leftovers[0].id).toBeDefined();
  });

  it("le prorata suit les portions, pas forcément les courses", () => {
    const one = recipeCost(curry, 1);
    const two = recipeCost(curry, 2);
    expect(two.prorata).toBeCloseTo(one.prorata * 2, 1);
    expect(two.basket).toBeGreaterThanOrEqual(one.basket);
    expect(two.basket).toBeLessThan(one.basket * 2);
  });
});
