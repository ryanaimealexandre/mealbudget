import { describe, expect, it } from "vitest";
import { getIngredient, INGREDIENTS, RECIPES, recipeFacts } from "../catalog";
import { DEFAULT_INPUT } from "../domain/schemas";
import type { GeneratorInput } from "../domain/types";
import {
  buildShoppingList,
  computePlanCosts,
  generatePlan,
  replaceMeal,
  shoppingTotals,
  suggestReplacements,
  suggestSavings,
} from "./index";
import { recipeMatchesInput } from "./context";

const input = (over: Partial<GeneratorInput> = {}): GeneratorInput => ({ ...DEFAULT_INPUT, ...over });

describe("catalogue", () => {
  it("n'a que des ingrédients connus et des identifiants uniques", () => {
    const ids = new Set(INGREDIENTS.map((i) => i.id));
    expect(ids.size).toBe(INGREDIENTS.length);
    const rIds = new Set(RECIPES.map((r) => r.id));
    expect(rIds.size).toBe(RECIPES.length);
    expect(new Set(RECIPES.map((r) => r.slug)).size).toBe(RECIPES.length);
    for (const r of RECIPES) {
      expect(r.steps.length).toBeGreaterThan(0);
      for (const ri of r.ingredients) {
        expect(ids.has(ri.id), `${r.id} → ${ri.id}`).toBe(true);
        expect(ri.qty).toBeGreaterThan(0);
      }
      expect(r.slug).toMatch(/^[a-z0-9-]+$/);
      expect(r.id).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("calcule des calories et coûts cohérents par portion", () => {
    for (const r of RECIPES) {
      const f = recipeFacts(r);
      expect(f.costPerPortion, r.id).toBeGreaterThan(0.1);
      expect(f.costPerPortion, r.id).toBeLessThan(4);
      const [min, max] = r.kind === "petit-dejeuner" ? [180, 650] : [300, 1100];
      expect(f.kcalPerPortion, r.id).toBeGreaterThanOrEqual(min);
      expect(f.kcalPerPortion, r.id).toBeLessThanOrEqual(max);
    }
  });

  it("propose des recettes pour chaque filtre du mode étudiant", () => {
    const facts = RECIPES.map((r) => ({ r, f: recipeFacts(r) }));
    expect(facts.filter(({ f }) => f.costPerPortion < 2).length).toBeGreaterThan(10);
    expect(facts.filter(({ f }) => f.microwave).length).toBeGreaterThan(5);
    expect(facts.filter(({ f }) => f.ingredientCount <= 5).length).toBeGreaterThan(5);
    expect(facts.filter(({ r }) => r.mealPrep).length).toBeGreaterThan(5);
    expect(facts.filter(({ f }) => f.shelfStable).length).toBeGreaterThan(2);
  });
});

describe("générateur", () => {
  it("génère 21 repas qui respectent les contraintes", () => {
    const i = input();
    const res = generatePlan(i, { seed: 42 });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.meals).toHaveLength(21);
    for (const m of res.meals) {
      const r = RECIPES.find((x) => x.id === m.recipeId)!;
      expect(recipeMatchesInput(r, i)).toBe(true);
      expect(r.kind === "petit-dejeuner").toBe(m.slot === "petit-dejeuner");
    }
    // pas deux fois le même plat le même jour ; 2 fois max par semaine (3 pour le meal prep)
    const counts = new Map<string, number>();
    for (let d = 0; d < 7; d++) {
      const day = res.meals.filter((m) => m.day === d && m.slot !== "petit-dejeuner").map((m) => m.recipeId);
      expect(new Set(day).size).toBe(day.length);
    }
    for (const m of res.meals.filter((x) => x.slot !== "petit-dejeuner")) counts.set(m.recipeId, (counts.get(m.recipeId) ?? 0) + 1);
    for (const [id, n] of counts) {
      expect(n, id).toBeLessThanOrEqual(RECIPES.find((r) => r.id === id)!.mealPrep ? 3 : 2);
    }
  });

  it("respecte un budget de 25 € pour une personne", () => {
    const res = generatePlan(input({ budget: 25 }), { seed: 7 });
    expect(res.ok && res.summary.shoppingTotal).toBeLessThanOrEqual(25);
  });

  describe("préférence chaud / froid", () => {
    const coldCount = (meals: { recipeId: string; slot: string }[], slot: string) =>
      meals.filter((m) => m.slot === slot && RECIPES.find((r) => r.id === m.recipeId)!.cold).length;
    const seeds = [1, 7, 42, 99, 2024];

    it("« chaud » : presque uniquement des plats chauds, dans le budget", () => {
      for (const seed of seeds) {
        const res = generatePlan(input({ budget: 25, temperature: "chaud" }), { seed });
        expect(res.ok).toBe(true);
        if (!res.ok) continue;
        expect(res.summary.shoppingTotal).toBeLessThanOrEqual(25);
        expect(coldCount(res.meals, "dejeuner") + coldCount(res.meals, "diner"), `graine ${seed}`).toBeLessThanOrEqual(1);
      }
    });

    it("« froid le midi » : froid à midi, chaud le soir", () => {
      for (const seed of seeds) {
        const res = generatePlan(input({ budget: 30, temperature: "froid-midi" }), { seed });
        expect(res.ok).toBe(true);
        if (!res.ok) continue;
        expect(coldCount(res.meals, "dejeuner"), `graine ${seed}`).toBeGreaterThanOrEqual(6);
        expect(coldCount(res.meals, "diner"), `graine ${seed}`).toBeLessThanOrEqual(1);
      }
    });

    it("« froid » : plats froids en majorité", () => {
      const res = generatePlan(input({ budget: 30, temperature: "froid" }), { seed: 42 });
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(coldCount(res.meals, "dejeuner") + coldCount(res.meals, "diner")).toBeGreaterThanOrEqual(11);
    });

    it("les remplacements respectent la préférence", () => {
      const i = input({ temperature: "chaud" });
      const res = generatePlan(i, { seed: 42 });
      if (!res.ok) throw new Error("plan attendu");
      const idx = res.meals.findIndex((m) => m.slot === "diner");
      for (const o of suggestReplacements(res.meals, idx, i)) {
        expect(RECIPES.find((r) => r.id === o.recipeId)!.cold ?? false).toBe(false);
      }
    });
  });

  describe("produits déjà disponibles (stock)", () => {
    const usedQty = (meals: { recipeId: string; servings: number }[], id: string) =>
      meals.reduce((sum, m) => {
        const ri = RECIPES.find((r) => r.id === m.recipeId)!.ingredients.find((x) => x.id === id && !x.optional);
        return sum + (ri ? ri.qty * m.servings : 0);
      }, 0);

    it("construit le menu autour des produits frais disponibles", () => {
      const stock = [
        { id: "courgettes", qty: 600 },
        { id: "champignons", qty: 500 },
        { id: "oeufs", qty: 6 },
      ];
      for (const seed of [1, 7, 42]) {
        const res = generatePlan(input({ stock }), { seed });
        const base = generatePlan(input(), { seed });
        expect(res.ok && base.ok).toBe(true);
        if (!res.ok || !base.ok) continue;
        // Le stock frais est utilisé autant que les recettes compatibles le permettent
        // (ici, au plus ~400 g de courgettes en 30 min max avec des plaques).
        expect(usedQty(res.meals, "courgettes"), `courgettes, graine ${seed}`).toBeGreaterThanOrEqual(200);
        expect(usedQty(res.meals, "courgettes")).toBeGreaterThan(usedQty(base.meals, "courgettes"));
        expect(usedQty(res.meals, "champignons"), `champignons, graine ${seed}`).toBeGreaterThanOrEqual(300);
        expect(usedQty(res.meals, "oeufs"), `œufs, graine ${seed}`).toBeGreaterThanOrEqual(3);
        expect(res.summary.shoppingTotal).toBeLessThan(base.summary.shoppingTotal);
      }
    });

    it("n'achète que la quantité manquante et réduit le panier", () => {
      const without = generatePlan(input(), { seed: 42 });
      const withStock = generatePlan(input({ stock: [{ id: "pates", qty: 1000 }, { id: "riz", qty: 1000 }] }), { seed: 42 });
      if (!without.ok || !withStock.ok) throw new Error("plans attendus");
      expect(withStock.summary.shoppingTotal).toBeLessThan(without.summary.shoppingTotal);

      const i = input({ stock: [{ id: "oeufs", qty: 6 }] });
      const meals = [
        { day: 0, slot: "diner" as const, recipeId: "omelette-champignons", servings: 1 },
        { day: 1, slot: "diner" as const, recipeId: "tortilla-espagnole", servings: 1 },
      ];
      const list = buildShoppingList(meals, i);
      const needEggs = usedQty(meals, "oeufs");
      const eggs = [...list.items, ...list.pantryChecks].find((x) => x.ingredientId === "oeufs")!;
      expect(eggs.owned).toBe(Math.min(6, needEggs));
      if (needEggs <= 6) expect(list.pantryChecks.some((x) => x.ingredientId === "oeufs")).toBe(true);
      expect(computePlanCosts(meals, i).summary.shoppingTotal).toBeLessThan(computePlanCosts(meals, input()).summary.shoppingTotal);
    });
  });

  it("est déterministe pour une même graine", () => {
    const a = generatePlan(input(), { seed: 123 });
    const b = generatePlan(input(), { seed: 123 });
    expect(a).toEqual(b);
  });

  it("respecte le régime vegan et les allergies", () => {
    const res = generatePlan(input({ diet: "vegan", allergens: ["gluten"], equipment: ["plaques", "micro-ondes", "four"] }), { seed: 3 });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    for (const m of res.meals) {
      const r = RECIPES.find((x) => x.id === m.recipeId)!;
      for (const ri of r.ingredients) {
        const ing = getIngredient(ri.id);
        expect(ing.origin).toBe("vegetal");
        expect(ing.allergens).not.toContain("gluten");
      }
    }
  });

  it("fonctionne sans aucun équipement", () => {
    const res = generatePlan(input({ equipment: [], budget: 30 }), { seed: 5 });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    for (const m of res.meals) expect(RECIPES.find((x) => x.id === m.recipeId)!.equipment).toEqual([]);
  });

  it("signale un budget trop bas au lieu d'échouer", () => {
    const res = generatePlan(input({ budget: 8 }), { seed: 1 });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.summary.overBudget).toBe(true);
    expect(res.warnings.length).toBeGreaterThan(0);
  });

  it("renvoie une erreur claire quand aucun plat ne correspond", () => {
    const res = generatePlan(input({ maxPrepMinutes: 5, diet: "vegan", slots: ["diner"] }), { seed: 1 });
    expect(res.ok).toBe(false);
  });

  it("s'adapte au nombre de personnes", () => {
    const res = generatePlan(input({ people: 3, budget: 70 }), { seed: 9 });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.meals.every((m) => m.servings === 3)).toBe(true);
  });

  it("utilise les prix personnalisés", () => {
    const base = generatePlan(input(), { seed: 11 });
    if (!base.ok) throw new Error();
    const costs = computePlanCosts(base.meals, input(), { pates: 10 });
    const usesPasta = base.meals.some((m) => RECIPES.find((r) => r.id === m.recipeId)!.ingredients.some((i) => i.id === "pates"));
    if (usesPasta) expect(costs.summary.shoppingTotal).toBeGreaterThan(base.summary.shoppingTotal);
  });
});

describe("liste de courses", () => {
  it("regroupe les ingrédients et son total correspond au panier", () => {
    const i = input();
    const res = generatePlan(i, { seed: 42 });
    if (!res.ok) throw new Error();
    const list = buildShoppingList(res.meals, i);
    const ids = list.items.map((x) => x.ingredientId);
    expect(new Set(ids).size).toBe(ids.length);
    const totals = shoppingTotals(list, { checked: {}, packs: {}, removed: {} });
    expect(totals.total).toBeCloseTo(res.summary.shoppingTotal, 2);
    // les basiques possédés ne sont pas dans le panier
    expect(list.items.some((x) => x.ingredientId === "sel")).toBe(false);
  });

  it("prend en compte les modifications de l'utilisateur", () => {
    const res = generatePlan(input(), { seed: 42 });
    if (!res.ok) throw new Error();
    const list = buildShoppingList(res.meals, input());
    const first = list.items[0];
    const base = shoppingTotals(list, { checked: {}, packs: {}, removed: {} });
    const removed = shoppingTotals(list, { checked: {}, packs: {}, removed: { [first.ingredientId]: true } });
    expect(removed.total).toBeCloseTo(base.total - first.packs * first.packPrice, 2);
    const more = shoppingTotals(list, { checked: { [first.ingredientId]: true }, packs: { [first.ingredientId]: first.packs + 1 }, removed: {} });
    expect(more.total).toBeCloseTo(base.total + first.packPrice, 2);
    expect(more.checkedCount).toBe(1);
  });
});

describe("remplacement et économies", () => {
  it("propose 3 alternatives distinctes et recalcule le budget", () => {
    const i = input();
    const res = generatePlan(i, { seed: 42 });
    if (!res.ok) throw new Error();
    const idx = res.meals.findIndex((m) => m.slot === "diner");
    const options = suggestReplacements(res.meals, idx, i);
    expect(options).toHaveLength(3);
    expect(new Set(options.map((o) => o.recipeId)).size).toBe(3);
    expect(options.map((o) => o.reason)).toEqual(["moins-chere", "plus-rapide", "plus-simple"]);
    const cheapest = options[0];
    const next = replaceMeal(res.meals, idx, cheapest.recipeId);
    const after = computePlanCosts(next, i);
    expect(after.summary.shoppingTotal).toBeCloseTo(res.summary.shoppingTotal + cheapest.shoppingDelta, 2);
  });

  it("calcule des économies cumulables", () => {
    const i = input({ budget: 60 });
    const res = generatePlan(i, { seed: 2 });
    if (!res.ok) throw new Error();
    const { suggestions, total } = suggestSavings(res.meals, i);
    let meals = res.meals;
    for (const s of suggestions) meals = replaceMeal(meals, s.mealIndex, s.toRecipeId);
    const after = computePlanCosts(meals, i).summary.shoppingTotal;
    expect(after).toBeCloseTo(res.summary.shoppingTotal - total, 1);
  });
});
