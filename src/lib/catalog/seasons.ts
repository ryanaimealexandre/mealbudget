import type { Recipe } from "../domain/types";

/**
 * Mois de pleine saison en France métropolitaine (1 = janvier), pour les fruits et
 * légumes frais du catalogue dont la saison compte vraiment (prix, goût, transport).
 * Les produits disponibles toute l'année (pommes de terre, oignons, ail, carottes,
 * champignons de Paris, bananes) sont neutres : ni bonus, ni malus.
 */
export const SEASONS: Record<string, readonly number[]> = {
  tomates: [6, 7, 8, 9],
  courgettes: [6, 7, 8, 9],
  poivrons: [7, 8, 9, 10],
  concombre: [5, 6, 7, 8, 9],
  pommes: [9, 10, 11, 12, 1, 2, 3],
  citron: [11, 12, 1, 2, 3],
};

export function isSeasonal(ingredientId: string): boolean {
  return ingredientId in SEASONS;
}

export function isInSeason(ingredientId: string, month: number): boolean {
  return SEASONS[ingredientId]?.includes(month) ?? false;
}

/** Ingrédients (non facultatifs) de saison et hors saison d'une recette pour un mois donné. */
export function recipeSeason(recipe: Pick<Recipe, "ingredients">, month: number) {
  const inSeason: string[] = [];
  const outOfSeason: string[] = [];
  for (const ri of recipe.ingredients) {
    if (ri.optional || !isSeasonal(ri.id)) continue;
    (isInSeason(ri.id, month) ? inSeason : outOfSeason).push(ri.id);
  }
  return { inSeason, outOfSeason };
}

/** Recette « de saison » : au moins un fruit ou légume de saison, aucun hors saison. */
export function isSeasonalRecipe(recipe: Pick<Recipe, "ingredients">, month: number): boolean {
  const { inSeason, outOfSeason } = recipeSeason(recipe, month);
  return inSeason.length > 0 && outOfSeason.length === 0;
}
