import { findRecipe } from "../catalog";
import type { GeneratorInput, MealSlot, PlannedMeal } from "../domain/types";
import { recipeMatchesInput, SLOT_KIND } from "../engine/context";
import { computePlanCosts } from "../engine/costing";

/**
 * Point d'extension pour une future IA (non activée dans le MVP).
 *
 * Règle d'or : l'IA ne fait que CHOISIR parmi les recettes du catalogue
 * (identifiants existants). Elle n'invente ni ingrédient, ni quantité, ni
 * prix : la proposition est validée ici puis chiffrée par le moteur.
 */
export type AssistantProposal = {
  meals: { day: number; slot: MealSlot; recipeId: string }[];
  /** Explication libre affichable à l'utilisateur. */
  rationale?: string;
};

export interface MenuAssistant {
  readonly name: string;
  propose(input: GeneratorInput, allowedRecipeIds: string[]): Promise<AssistantProposal>;
}

export type ValidationResult =
  | { ok: true; meals: PlannedMeal[]; shoppingTotal: number }
  | { ok: false; errors: string[] };

/** Valide une proposition d'IA : recettes connues, compatibles avec le profil, créneaux cohérents. */
export function validateProposal(proposal: AssistantProposal, input: GeneratorInput): ValidationResult {
  const errors: string[] = [];
  const meals: PlannedMeal[] = [];
  const seen = new Set<string>();

  for (const m of proposal.meals) {
    const recipe = findRecipe(m.recipeId);
    const key = `${m.day}-${m.slot}`;
    if (!recipe) errors.push(`Recette inconnue : ${m.recipeId}`);
    else if (!Number.isInteger(m.day) || m.day < 0 || m.day > 6) errors.push(`Jour invalide : ${m.day}`);
    else if (!input.slots.includes(m.slot)) errors.push(`Créneau non demandé : ${m.slot}`);
    else if (recipe.kind !== SLOT_KIND[m.slot]) errors.push(`${recipe.name} ne convient pas au créneau ${m.slot}`);
    else if (!recipeMatchesInput(recipe, input)) errors.push(`${recipe.name} ne respecte pas le profil`);
    else if (seen.has(key)) errors.push(`Créneau en double : ${key}`);
    else {
      seen.add(key);
      meals.push({ day: m.day, slot: m.slot, recipeId: recipe.id, servings: input.people });
    }
  }
  if (errors.length) return { ok: false, errors };
  return { ok: true, meals, shoppingTotal: computePlanCosts(meals, input).summary.shoppingTotal };
}

/** Aucun assistant IA n'est configuré dans le MVP : le moteur déterministe est utilisé. */
export function getMenuAssistant(): MenuAssistant | null {
  return null;
}
