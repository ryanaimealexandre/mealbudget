import { getRecipe } from "../catalog";
import type { PlannedMeal, Recipe } from "../domain/types";
import { buildShoppingList, generatePlan, type ShoppingListData } from "../engine";
import type { MenuPage } from "./menu-pages";
import { MENU_PAGES } from "./menu-pages";

export type MenuPagePlan = {
  meals: PlannedMeal[];
  total: number;
  list: ShoppingListData;
  /** Recettes distinctes du menu, dans l'ordre d'apparition. */
  recipes: Recipe[];
  perPersonPerDay: number;
  perPortion: number;
};

const cache = new Map<string, MenuPagePlan | null>();

/**
 * Menu calculé par le moteur pour une page (mis en cache : la même page est
 * rendue plusieurs fois au build, et les pages recettes interrogent toutes les pages).
 */
export function menuPagePlan(page: MenuPage): MenuPagePlan | null {
  if (cache.has(page.slug)) return cache.get(page.slug)!;
  const res = generatePlan(page.input, { seed: page.seed });
  let plan: MenuPagePlan | null = null;
  if (res.ok) {
    const ids = [...new Set(res.meals.map((m) => m.recipeId))];
    const portions = res.meals.length * page.input.people;
    plan = {
      meals: res.meals,
      total: res.summary.shoppingTotal,
      list: buildShoppingList(res.meals, page.input),
      recipes: ids.map(getRecipe),
      perPersonPerDay: res.summary.shoppingTotal / (7 * page.input.people),
      perPortion: portions > 0 ? res.summary.shoppingTotal / portions : 0,
    };
  }
  cache.set(page.slug, plan);
  return plan;
}

/** Pages menu dans lesquelles apparaît une recette (maillage depuis les pages recettes). */
export function menuPagesWithRecipe(recipeId: string, limit = 4): MenuPage[] {
  return MENU_PAGES.filter((p) => menuPagePlan(p)?.recipes.some((r) => r.id === recipeId)).slice(0, limit);
}
