import { describe, expect, it } from "vitest";
import { DEFAULT_INPUT } from "../domain/schemas";
import { generatePlan } from "../engine";
import { GUIDES } from "./guides";
import { MENU_PAGES } from "./menu-pages";

/**
 * Les pages publiques affichent des menus calculés par le moteur : on vérifie
 * qu'aucun ne dépasse le budget annoncé (sinon la page serait trompeuse).
 */
describe("menus publiés (pages SEO et guides)", () => {
  it("chaque page menu respecte son budget et a une adresse unique", () => {
    expect(new Set(MENU_PAGES.map((p) => p.slug)).size).toBe(MENU_PAGES.length);
    for (const page of MENU_PAGES) {
      const res = generatePlan(page.input, { seed: page.seed });
      expect(res.ok, page.slug).toBe(true);
      if (!res.ok) continue;
      expect(res.summary.shoppingTotal, page.slug).toBeLessThanOrEqual(page.input.budget);
    }
  });

  it("les pages menu ne se dupliquent pas entre elles", () => {
    const signatures = MENU_PAGES.map((p) => {
      const res = generatePlan(p.input, { seed: p.seed });
      return res.ok ? `${p.input.people}|${res.meals.map((m) => m.recipeId).join(",")}` : p.slug;
    });
    expect(new Set(signatures).size).toBe(MENU_PAGES.length);
  });

  it("l'exemple de la page d'accueil respecte son budget", () => {
    // Doit rester identique à l'exemple de src/app/(marketing)/page.tsx.
    const res = generatePlan({ ...DEFAULT_INPUT, budget: 25 }, { seed: 25 });
    expect(res.ok && res.summary.shoppingTotal).toBeLessThanOrEqual(25);
  });

  it("chaque exemple de guide respecte son budget", () => {
    for (const g of GUIDES) {
      if (!g.example) continue;
      const res = generatePlan(g.example.input, { seed: g.example.seed });
      expect(res.ok, g.slug).toBe(true);
      if (!res.ok) continue;
      expect(res.summary.shoppingTotal, g.slug).toBeLessThanOrEqual(g.example.input.budget);
    }
  });
});
