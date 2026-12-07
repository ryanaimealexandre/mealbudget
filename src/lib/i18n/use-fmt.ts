"use client";

import { useMemo } from "react";
import {
  ALLERGEN_LABELS,
  CATEGORY_LABELS,
  DIET_LABELS,
  DIFFICULTY_LABELS,
  EQUIPMENT_LABELS,
  getIngredient,
} from "../catalog";
import type { Allergen, Diet, Equipment, Ingredient, MealSlot, Recipe } from "../domain/types";
import { DAY_NAMES, DAY_SHORT, euro, euroDelta, euroRound, formatMinutes, formatQty, SLOT_LABELS } from "../format";
import {
  ALLERGEN_LABELS_EN,
  CATEGORY_LABELS_EN,
  DAY_NAMES_EN,
  DAY_SHORT_EN_FULL,
  DIET_LABELS_EN,
  DIFFICULTY_LABELS_EN,
  EQUIPMENT_LABELS_EN,
  INGREDIENTS_EN,
  SLOT_LABELS_EN,
} from "./en/catalog-en";
import { euroEn, euroRoundEn, formatMinutesEn, formatQtyEn, recipeEn } from "./en/format-en";
import { useLocale } from "./use-locale";
import type { Locale } from "./locale";

const euroDeltaEn = (n: number) => {
  if (Math.abs(n) < 0.005) return "±€0.00";
  return `${n > 0 ? "+" : "−"}${euroEn(Math.abs(n))}`;
};

/** Formats et libellés du catalogue dans la langue de l'utilisateur. */
export function fmtFor(locale: Locale) {
  const en = locale === "en";
  return {
    locale,
    euro: en ? euroEn : euro,
    euroRound: en ? euroRoundEn : euroRound,
    euroDelta: en ? euroDeltaEn : euroDelta,
    minutes: en ? formatMinutesEn : formatMinutes,
    /** Nombre décimal court (ex. « 2,75 » / « 2.75 »). */
    number: (n: number) => new Intl.NumberFormat(en ? "en-GB" : "fr-FR", { maximumFractionDigits: 2 }).format(n),
    qty: (qty: number, ing: Ingredient) => (en ? formatQtyEn(qty, ing) : formatQty(qty, ing)),
    recipeName: (r: Recipe) => (en ? recipeEn(r).name : r.name),
    recipeDescription: (r: Recipe) => (en ? recipeEn(r).description : r.description),
    recipeSteps: (r: Recipe) => (en ? recipeEn(r).steps : r.steps),
    recipeTips: (r: Recipe) => (en ? recipeEn(r).tips : r.tips),
    /** Page recette publique dans la langue de l'utilisateur. */
    recipeHref: (r: Recipe, portions?: number) => {
      const base = r.custom ? `/mes-recettes/voir?id=${r.id}` : en ? `/en/recipes/${recipeEn(r).slug}` : `/recettes/${r.slug}`;
      if (!portions || portions <= 1) return base;
      return `${base}${base.includes("?") ? "&" : "?"}portions=${portions}`;
    },
    ingredientName: (id: string) => (en ? (INGREDIENTS_EN[id]?.name ?? getIngredient(id).name) : getIngredient(id).name),
    packLabel: (id: string) => (en ? (INGREDIENTS_EN[id]?.pack ?? getIngredient(id).pack.label) : getIngredient(id).pack.label),
    slot: (s: MealSlot) => (en ? SLOT_LABELS_EN[s] : SLOT_LABELS[s]),
    dayName: (i: number) => (en ? DAY_NAMES_EN[i] : DAY_NAMES[i]),
    dayShort: (i: number) => (en ? DAY_SHORT_EN_FULL[i] : DAY_SHORT[i]),
    category: (c: Ingredient["category"]) => (en ? CATEGORY_LABELS_EN[c] : CATEGORY_LABELS[c]),
    diet: (d: Diet) => (en ? DIET_LABELS_EN[d] : DIET_LABELS[d]),
    equipment: (e: Equipment) => (en ? EQUIPMENT_LABELS_EN[e] : EQUIPMENT_LABELS[e]),
    allergen: (a: Allergen) => (en ? ALLERGEN_LABELS_EN[a] : ALLERGEN_LABELS[a]),
    difficulty: (d: 1 | 2 | 3) => (en ? DIFFICULTY_LABELS_EN[d] : DIFFICULTY_LABELS[d]),
  };
}

export type Fmt = ReturnType<typeof fmtFor>;

export function useFmt(): Fmt {
  const locale = useLocale();
  return useMemo(() => fmtFor(locale), [locale]);
}
