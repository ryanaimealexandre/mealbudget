import type {
  Allergen,
  Diet,
  Equipment,
  Ingredient,
  IngredientOrigin,
  PriceOverrides,
  Recipe,
} from "../domain/types";
import { findCustomRecipe } from "./custom";
import { INGREDIENTS } from "./ingredients";
import { RECIPES } from "./recipes";

export { INGREDIENTS, RECIPES };
export { isCustomRecipeId, newCustomRecipeId, registerCustomRecipes } from "./custom";

const ingredientById = new Map(INGREDIENTS.map((i) => [i.id, i]));
const recipeById = new Map(RECIPES.map((r) => [r.id, r]));
const recipeBySlug = new Map(RECIPES.map((r) => [r.slug, r]));

export function getIngredient(id: string): Ingredient {
  const ing = ingredientById.get(id);
  if (!ing) throw new Error(`Ingrédient inconnu : ${id}`);
  return ing;
}

export function findIngredient(id: string): Ingredient | undefined {
  return ingredientById.get(id);
}

export function getRecipe(id: string): Recipe {
  const r = recipeById.get(id) ?? findCustomRecipe(id);
  if (!r) throw new Error(`Recette inconnue : ${id}`);
  return r;
}

export function findRecipe(id: string): Recipe | undefined {
  return recipeById.get(id) ?? findCustomRecipe(id);
}

export function findRecipeBySlug(slug: string): Recipe | undefined {
  return recipeBySlug.get(slug);
}

// ─────────────────────────── Prix ───────────────────────────

/** Prix d'un conditionnement : prix personnalisé s'il existe, sinon prix indicatif. */
export function packPrice(ing: Ingredient, overrides?: PriceOverrides): number {
  const o = overrides?.[ing.id];
  return typeof o === "number" && Number.isFinite(o) && o >= 0 ? o : ing.pack.price;
}

/** Prix par unité de base (€/g, €/ml ou €/pièce). */
export function unitPrice(ing: Ingredient, overrides?: PriceOverrides): number {
  return packPrice(ing, overrides) / ing.pack.size;
}

// ─────────────────────────── Régimes ───────────────────────────

const ALLOWED_ORIGINS: Record<Diet, IngredientOrigin[]> = {
  omnivore: ["vegetal", "laitier", "oeuf", "poisson", "viande", "porc"],
  "sans-porc": ["vegetal", "laitier", "oeuf", "poisson", "viande"],
  pescetarien: ["vegetal", "laitier", "oeuf", "poisson"],
  vegetarien: ["vegetal", "laitier", "oeuf"],
  vegan: ["vegetal"],
};

export function ingredientFitsDiet(ing: Ingredient, diet: Diet): boolean {
  return ALLOWED_ORIGINS[diet].includes(ing.origin);
}

// ─────────────────────────── Infos dérivées des recettes ───────────────────────────

export type RecipeFacts = {
  costPerPortion: number;
  kcalPerPortion: number;
  /** Allergènes des ingrédients obligatoires (les facultatifs sont signalés à part). */
  allergens: Allergen[];
  diets: Diet[];
  /** Nombre d'ingrédients hors basiques de placard et facultatifs. */
  ingredientCount: number;
  noCook: boolean;
  microwave: boolean;
  /** Réalisable sans four. */
  withoutOven: boolean;
  /** Tous les ingrédients (hors basiques) se conservent longtemps (placard / congélateur). */
  shelfStable: boolean;
};

export function ingredientKcal(ing: Ingredient, qty: number): number {
  return ing.unit === "pc" ? qty * ing.kcal : (qty / 100) * ing.kcal;
}

export function recipeFacts(recipe: Recipe, overrides?: PriceOverrides): RecipeFacts {
  let cost = 0;
  let kcal = 0;
  const allergens = new Set<Allergen>();
  let ingredientCount = 0;
  let shelfStable = true;

  for (const ri of recipe.ingredients) {
    if (ri.optional) continue;
    const ing = getIngredient(ri.id);
    cost += ri.qty * unitPrice(ing, overrides);
    kcal += ingredientKcal(ing, ri.qty);
    ing.allergens.forEach((a) => allergens.add(a));
    if (!ing.pantry) {
      ingredientCount++;
      if (ing.storage === "frais") shelfStable = false;
    }
  }

  const diets = (Object.keys(ALLOWED_ORIGINS) as Diet[]).filter((d) =>
    recipe.ingredients.every((ri) => ri.optional || ingredientFitsDiet(getIngredient(ri.id), d)),
  );

  const eq = recipe.equipment;
  return {
    costPerPortion: cost,
    kcalPerPortion: Math.round(kcal),
    allergens: [...allergens],
    diets,
    ingredientCount,
    noCook: eq.length === 0,
    microwave: eq.length === 0 || eq.includes("micro-ondes"),
    withoutOven: eq.length === 0 || eq.some((e) => e !== "four"),
    shelfStable,
  };
}

export function recipeFitsEquipment(recipe: Recipe, equipment: Equipment[]): boolean {
  return recipe.equipment.length === 0 || recipe.equipment.some((e) => equipment.includes(e));
}

// ─────────────────────────── Libellés ───────────────────────────

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  plaques: "Plaques de cuisson",
  four: "Four",
  "micro-ondes": "Micro-ondes",
  "air-fryer": "Air fryer",
};

export const DIET_LABELS: Record<Diet, string> = {
  omnivore: "Je mange de tout",
  "sans-porc": "Sans porc",
  pescetarien: "Pescétarien",
  vegetarien: "Végétarien",
  vegan: "Vegan",
};

export const ALLERGEN_LABELS: Record<Allergen, string> = {
  gluten: "Gluten",
  lactose: "Lactose",
  oeuf: "Œufs",
  arachide: "Arachide",
  "fruits-a-coque": "Fruits à coque",
  soja: "Soja",
  poisson: "Poisson",
  sesame: "Sésame",
  moutarde: "Moutarde",
  celeri: "Céleri",
};

export const CATEGORY_LABELS: Record<Ingredient["category"], string> = {
  "fruits-legumes": "Fruits & légumes",
  feculents: "Féculents",
  proteines: "Viandes, poissons & œufs",
  "produits-laitiers": "Produits laitiers",
  conserves: "Conserves",
  surgeles: "Surgelés",
  boulangerie: "Boulangerie",
  epicerie: "Épicerie",
  condiments: "Condiments & épices",
};

/** Ordre de parcours conseillé dans un supermarché. */
export const CATEGORY_ORDER: Ingredient["category"][] = [
  "fruits-legumes",
  "boulangerie",
  "feculents",
  "conserves",
  "epicerie",
  "condiments",
  "produits-laitiers",
  "proteines",
  "surgeles",
];

export const DIFFICULTY_LABELS: Record<1 | 2 | 3, string> = {
  1: "Facile",
  2: "Moyen",
  3: "Avancé",
};

export const STORES = ["Lidl", "Aldi", "Leclerc", "Carrefour", "Intermarché", "Auchan", "Super U", "Netto", "Monoprix"] as const;
