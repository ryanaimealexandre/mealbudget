/**
 * Moteur de génération de menus MealBudget.
 *
 * Pur TypeScript, sans dépendance serveur : il est utilisé par les routes API
 * (génération, remplacement) et côté client (recalcul instantané des coûts,
 * liste de courses, économies).
 */
export { generatePlan, planDays, type GenerateResult, type GenerateOptions } from "./generator";
export { computePlanCosts, mealCost, round2, type PlanCosts, type MealCost } from "./costing";
export {
  buildShoppingList,
  shoppingTotals,
  EMPTY_SHOPPING_STATE,
  type ShoppingItem,
  type ShoppingListData,
  type ShoppingUserState,
} from "./shopping";
export { suggestReplacements, replaceMeal, type ReplacementOption, type ReplacementReason } from "./replace";
export { suggestSavings, type SavingSuggestion } from "./savings";
export { leftoversEnabled, leftoverSourceIndex, leftoverTargetIndex } from "./leftovers";
export { effectiveAllergens, recipeMatchesInput, SLOT_ORDER } from "./context";
export { randomSeed } from "./rng";
export { batchCookingPlan, BATCH_LAST_DAY, type BatchPlan, type BatchDish } from "./batch";
