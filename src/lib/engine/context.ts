import {
  findRecipe,
  getIngredient,
  INGREDIENTS,
  ingredientFitsDiet,
  ingredientKcal,
  packPrice,
  RECIPES,
  recipeFitsEquipment,
  registerCustomRecipes,
} from "../catalog";
import type { GeneratorInput, MealSlot, PriceOverrides, Recipe, RecipeKind } from "../domain/types";
import { recipeSeason } from "../catalog/seasons";
import { ownedQuantity } from "./costing";

/**
 * Contexte de calcul partagé par le générateur, le remplacement, les économies
 * et la liste de courses. Il pré-indexe les ingrédients dans des tableaux
 * typés pour permettre une évaluation incrémentale très rapide des plans.
 */

export type Candidate = {
  /** Index dans ctx.candidates */
  idx: number;
  recipe: Recipe;
  kind: RecipeKind;
  /** Ingrédients indexés, quantités PAR PORTION. */
  ings: { i: number; q: number }[];
  kcalPerPortion: number;
  /** Féculent principal (pâtes, riz…) : sert à varier la base des repas. -1 si aucun. */
  base: number;
  /** Respecte les contraintes de l'utilisateur (sinon : présent uniquement car déjà dans un plan). */
  eligible: boolean;
  /** Recette aimée par l'utilisateur : légèrement favorisée. */
  liked: boolean;
  /**
   * Petit bonus aléatoire tiré à chaque génération (en euros équivalents) : deux menus
   * générés à la suite ne retombent pas toujours sur les mêmes plats les moins chers.
   */
  novelty: number;
  /** Bonus de saison (euros équivalents, par repas) : positif = fruits/légumes de saison, négatif = hors saison. */
  season: number;
};

export type EngineContext = {
  input: GeneratorInput;
  overrides: PriceOverrides;
  ingredientIds: string[];
  ingIndex: Map<string, number>;
  packSize: Float64Array;
  packPrice: Float64Array;
  /** Quantité déjà possédée (Infinity pour un basique de placard, 0 si rien). */
  owned: Float64Array;
  perishable: Uint8Array;
  candidates: Candidate[];
  candidateByRecipe: Map<string, number>;
  pools: Record<RecipeKind, number[]>;
  /** Poids d'un euro économisé sous la cible de budget (1 = menu le plus économique). */
  savingsWeight: number;
  /** Plafond de dépense du mode variété (Infinity hors de ce mode). */
  costCap: number;
};

/**
 * Fruits et légumes de saison (quand le mois est connu), en euros équivalents par repas :
 * petit bonus par produit de saison (2 au plus), malus plus net par produit hors saison
 * (tomates en décembre…). Faible devant le budget : la saison départage des menus proches.
 */
export const SEASON_WEIGHTS = { inSeason: 0.2, outOfSeason: 0.45 } as const;

export const SLOT_KIND: Record<MealSlot, RecipeKind> = {
  "petit-dejeuner": "petit-dejeuner",
  dejeuner: "plat",
  diner: "plat",
};

export const SLOT_ORDER: MealSlot[] = ["petit-dejeuner", "dejeuner", "diner"];

/** Féculents de base utilisés pour éviter « des pâtes tous les jours ». */
export const STARCH_BASES = [
  "pates",
  "riz",
  "semoule",
  "nouilles",
  "pommes-de-terre",
  "pain-mie",
  "tortillas",
  "lentilles-corail",
  "lentilles-vertes",
  "pois-chiches",
  "haricots-rouges",
  "frites",
  "gnocchi",
  "lasagnes",
  "pate-brisee",
  "pain-burger",
];

type Constraints = Pick<GeneratorInput, "diet" | "allergens" | "excludedIngredients" | "members">;

/** Allergies à respecter : celles du profil et celles de chaque membre du foyer. */
export function effectiveAllergens(input: Pick<GeneratorInput, "allergens" | "members">) {
  if (!input.members?.length) return input.allergens;
  return [...new Set([...input.allergens, ...input.members.flatMap((m) => m.allergens)])];
}

/** Un ingrédient est-il compatible avec le régime, les allergies et les exclusions ? */
export function ingredientAllowed(ingredientId: string, input: Constraints): boolean {
  const ing = getIngredient(ingredientId);
  const allergens = effectiveAllergens(input);
  return (
    ingredientFitsDiet(ing, input.diet) &&
    !ing.allergens.some((a) => allergens.includes(a)) &&
    !input.excludedIngredients.includes(ing.id)
  );
}

/**
 * Vérifie qu'une recette respecte toutes les contraintes de l'utilisateur.
 * Un ingrédient FACULTATIF incompatible n'exclut pas la recette : il est
 * simplement retiré (voir `recipeIngredientsFor`).
 */
export function recipeMatchesInput(recipe: Recipe, input: GeneratorInput): boolean {
  if (recipe.prepMinutes > input.maxPrepMinutes) return false;
  if (input.dislikedRecipes?.includes(recipe.id)) return false;
  if (!recipeFitsEquipment(recipe, input.equipment)) return false;
  return recipe.ingredients.every((ri) => ri.optional || ingredientAllowed(ri.id, input));
}

/**
 * Ingrédients d'une recette adaptés au profil : les ingrédients facultatifs
 * incompatibles (régime, allergie, exclusion) sont retirés.
 */
export function recipeIngredientsFor(
  recipe: Recipe,
  input?: Constraints,
) {
  if (!input) return recipe.ingredients;
  return recipe.ingredients.filter((ri) => !ri.optional || ingredientAllowed(ri.id, input));
}

function makeCandidate(ctx: EngineContext, recipe: Recipe, eligible: boolean): number {
  const idx = ctx.candidates.length;
  let kcal = 0;
  const ings = recipe.ingredients
    .filter((ri) => !ri.optional)
    .map((ri) => {
      kcal += ingredientKcal(getIngredient(ri.id), ri.qty);
      const i = ctx.ingIndex.get(ri.id);
      if (i === undefined) throw new Error(`Ingrédient inconnu : ${ri.id}`);
      return { i, q: ri.qty };
    });
  let base = -1;
  let baseQty = 0;
  recipe.ingredients.forEach((ri) => {
    const b = STARCH_BASES.indexOf(ri.id);
    if (b >= 0 && ri.qty > baseQty) {
      base = b;
      baseQty = ri.qty;
    }
  });
  // Une recette perso compte comme aimée : l'utilisateur l'a ajoutée pour la manger.
  const liked = Boolean(recipe.custom || ctx.input.likedRecipes?.includes(recipe.id));
  let season = 0;
  if (ctx.input.month) {
    const { inSeason, outOfSeason } = recipeSeason(recipe, ctx.input.month);
    season = Math.min(2, inSeason.length) * SEASON_WEIGHTS.inSeason - outOfSeason.length * SEASON_WEIGHTS.outOfSeason;
  }
  ctx.candidates.push({ idx, recipe, kind: recipe.kind, ings, kcalPerPortion: kcal, base, eligible, liked, novelty: 0, season });
  ctx.candidateByRecipe.set(recipe.id, idx);
  if (eligible) ctx.pools[recipe.kind].push(idx);
  return idx;
}

export function buildContext(input: GeneratorInput, overrides: PriceOverrides = {}): EngineContext {
  const ingredientIds = INGREDIENTS.map((i) => i.id);
  const ctx: EngineContext = {
    input,
    overrides,
    ingredientIds,
    ingIndex: new Map(ingredientIds.map((id, i) => [id, i])),
    packSize: Float64Array.from(INGREDIENTS.map((i) => i.pack.size)),
    packPrice: Float64Array.from(INGREDIENTS.map((i) => packPrice(i, overrides))),
    owned: Float64Array.from(INGREDIENTS.map((i) => ownedQuantity(i.id, input))),
    perishable: Uint8Array.from(INGREDIENTS.map((i) => (i.perishable ? 1 : 0))),
    candidates: [],
    candidateByRecipe: new Map(),
    pools: { "petit-dejeuner": [], plat: [] },
    savingsWeight: 1,
    costCap: Number.POSITIVE_INFINITY,
  };
  // Recettes perso : enregistrées pour que le reste du moteur les retrouve, puis candidates
  // comme les autres (mêmes contraintes de régime, d'allergies, d'équipement et de temps).
  registerCustomRecipes(input.customRecipes);
  for (const recipe of [...RECIPES, ...(input.customRecipes ?? [])]) {
    if (recipeMatchesInput(recipe, input)) makeCandidate(ctx, recipe, true);
  }
  return ctx;
}

/** Renvoie l'index candidat d'une recette, en l'ajoutant (non éligible) si elle est hors critères. */
export function candidateIndex(ctx: EngineContext, recipeId: string): number {
  const existing = ctx.candidateByRecipe.get(recipeId);
  if (existing !== undefined) return existing;
  const recipe = findRecipe(recipeId);
  if (!recipe) throw new Error(`Recette inconnue : ${recipeId}`);
  return makeCandidate(ctx, recipe, false);
}
