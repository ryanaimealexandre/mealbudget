import { getIngredient, packPrice } from "./catalog";
import { DEFAULT_PANTRY } from "./domain/schemas";
import type { PriceOverrides, Recipe } from "./domain/types";

export type RecipeCost = {
  /** Coût des quantités utilisées (le reste des produits sert à d'autres repas). */
  prorata: number;
  /** Courses à faire pour cuisiner SEULEMENT cette recette (produits vendus en entier). */
  basket: number;
  /** Produits achetés en entier dont il restera une bonne partie (du plus gros reste au plus petit). */
  leftovers: { id: string; qty: number }[];
  /** Basiques de placard supposés déjà à la maison (non comptés dans `basket`). */
  pantryUsed: string[];
};

/**
 * Deux façons honnêtes de compter le prix d'une recette :
 *  - au prorata : ce que coûtent les quantités mangées (juste si le reste est utilisé ailleurs) ;
 *  - à l'achat : ce qu'on paie en caisse pour la faire seule (boîtes et sachets entiers).
 */
export function recipeCost(recipe: Recipe, portions: number, overrides?: PriceOverrides, pantry: string[] = DEFAULT_PANTRY): RecipeCost {
  let prorata = 0;
  let basket = 0;
  const leftovers: { id: string; qty: number; value: number }[] = [];
  const pantryUsed: string[] = [];
  for (const ri of recipe.ingredients) {
    if (ri.optional) continue;
    const ing = getIngredient(ri.id);
    const price = packPrice(ing, overrides);
    const need = ri.qty * portions;
    prorata += (need * price) / ing.pack.size;
    if (pantry.includes(ri.id)) {
      pantryUsed.push(ri.id);
      continue;
    }
    const packs = Math.ceil(need / ing.pack.size - 1e-6);
    basket += packs * price;
    const left = packs * ing.pack.size - need;
    if (left > 1e-6) leftovers.push({ id: ri.id, qty: left, value: (left / ing.pack.size) * price });
  }
  return {
    prorata: round2(prorata),
    basket: round2(basket),
    leftovers: leftovers.sort((a, b) => b.value - a.value).map(({ id, qty }) => ({ id, qty })),
    pantryUsed,
  };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}
