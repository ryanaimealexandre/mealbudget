import { getIngredient, RECIPES } from "../../catalog";
import type { Ingredient, Recipe } from "../../domain/types";
import { INGREDIENTS_EN, RECIPES_EN, type RecipeEn } from "./catalog-en";

const euroFmt = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
const euroShortFmt = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

/** 12.5 → "€12.50" */
export function euroEn(n: number): string {
  return euroFmt.format(n);
}

/** 25 → "€25" */
export function euroRoundEn(n: number): string {
  return Number.isInteger(n) ? euroShortFmt.format(n) : euroFmt.format(n);
}

export function ingredientNameEn(id: string): string {
  return INGREDIENTS_EN[id]?.name ?? getIngredient(id).name;
}

export function packLabelEn(id: string): string {
  return INGREDIENTS_EN[id]?.pack ?? getIngredient(id).pack.label;
}

const FRACTIONS: [number, string][] = [
  [0.25, "¼"],
  [0.33, "⅓"],
  [0.5, "½"],
  [0.66, "⅔"],
  [0.75, "¾"],
];

function prettyNumber(n: number): string {
  const whole = Math.floor(n + 1e-9);
  const frac = n - whole;
  if (frac < 0.05) return String(whole);
  const match = FRACTIONS.find(([v]) => Math.abs(v - frac) < 0.05);
  if (match) return whole === 0 ? match[1] : `${whole} ${match[1]}`;
  return n.toLocaleString("en-GB", { maximumFractionDigits: 1 });
}

/** "110 g", "1.2 kg", "½ banana". */
export function formatQtyEn(qty: number, ing: Pick<Ingredient, "id" | "unit">): string {
  if (ing.unit === "pc") {
    const label = INGREDIENTS_EN[ing.id]?.piece ?? { one: "piece", many: "pieces" };
    return `${prettyNumber(qty)} ${qty > 1.05 ? label.many : label.one}`;
  }
  const big = ing.unit === "g" ? "kg" : "L";
  if (qty >= 1000) return `${(qty / 1000).toLocaleString("en-GB", { maximumFractionDigits: 2 })} ${big}`;
  if (qty < 1) return `${qty.toLocaleString("en-GB", { maximumFractionDigits: 1 })} ${ing.unit}`;
  return `${Math.round(qty)} ${ing.unit}`;
}

export function formatMinutesEn(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** English text of a recipe (falls back to French if a translation is missing). */
export function recipeEn(recipe: Recipe): RecipeEn {
  return (
    RECIPES_EN[recipe.id] ?? {
      slug: recipe.slug,
      name: recipe.name,
      description: recipe.description,
      steps: recipe.steps,
      tips: recipe.tips,
    }
  );
}

export function findRecipeByEnSlug(slug: string): Recipe | undefined {
  return RECIPES.find((r) => RECIPES_EN[r.id]?.slug === slug);
}

export const PRICE_DISCLAIMER_EN =
  "Indicative prices (estimated order of magnitude in French discount supermarkets), not taken from in-store price checks. Real prices vary by shop and season: you can edit them in the app.";
