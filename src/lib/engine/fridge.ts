import { getIngredient, packPrice, RECIPES } from "../catalog";
import type { GeneratorInput, PriceOverrides, Recipe } from "../domain/types";
import { recipeIngredientsFor, recipeMatchesInput } from "./context";
import { ownedQuantity, packsFor, round2 } from "./costing";

/**
 * Mode « Vider mon frigo » : recettes réalisables avec ce que l'utilisateur a déjà
 * (son stock + ses basiques de placard), ou presque (1 ou 2 produits à acheter).
 */

export type FridgeMissing = { id: string; qty: number; packs: number; cost: number };

export type FridgeMatch = {
  recipe: Recipe;
  /** Produits du stock utilisés par la recette. */
  used: string[];
  /** La recette utilise au moins un produit à consommer vite. */
  usesPerishable: boolean;
  /** Produits à acheter (quantité manquante, conditionnements, coût). */
  missing: FridgeMissing[];
  missingCost: number;
};

export const FRIDGE_MAX_MISSING = 2;

export function fridgeMatches(
  input: GeneratorInput,
  overrides: PriceOverrides = {},
  portions: number = input.people,
): FridgeMatch[] {
  const stockIds = new Set((input.stock ?? []).filter((s) => s.qty > 0).map((s) => s.id));
  if (stockIds.size === 0) return [];
  // Le temps maximal du profil est ignoré : on cherche surtout à utiliser ce qui reste.
  const constraints = { ...input, maxPrepMinutes: Infinity };
  const results: FridgeMatch[] = [];

  for (const recipe of RECIPES) {
    if (!recipeMatchesInput(recipe, constraints)) continue;
    const ingredients = recipeIngredientsFor(recipe, input).filter((ri) => !ri.optional);
    const used = ingredients.filter((ri) => stockIds.has(ri.id)).map((ri) => ri.id);
    if (used.length === 0) continue;

    const missing: FridgeMissing[] = [];
    for (const ri of ingredients) {
      const need = ri.qty * portions;
      const owned = ownedQuantity(ri.id, input);
      if (owned >= need) continue;
      const ing = getIngredient(ri.id);
      const qty = need - owned;
      const packs = packsFor(qty, ing.pack.size);
      missing.push({ id: ri.id, qty, packs, cost: round2(packs * packPrice(ing, overrides)) });
    }
    if (missing.length > FRIDGE_MAX_MISSING) continue;

    results.push({
      recipe,
      used,
      usesPerishable: used.some((id) => getIngredient(id).perishable),
      missing,
      missingCost: round2(missing.reduce((sum, m) => sum + m.cost, 0)),
    });
  }

  // D'abord ce qui est réalisable tout de suite, puis ce qui utilise des produits périssables
  // et le plus de produits du stock, enfin le moins cher à compléter.
  return results.sort(
    (a, b) =>
      a.missing.length - b.missing.length ||
      Number(b.usesPerishable) - Number(a.usesPerishable) ||
      b.used.length - a.used.length ||
      a.missingCost - b.missingCost ||
      a.recipe.name.localeCompare(b.recipe.name, "fr"),
  );
}
