import { z } from "zod";
import { INGREDIENTS } from "../catalog/ingredients";
import { CUSTOM_RECIPE_ID } from "../catalog/custom";
import { RECIPES } from "../catalog/recipes";
import type { GeneratorInput } from "./types";

/** Schémas de validation (Zod) partagés entre le client et les routes API. */

const ingredientIds = new Set(INGREDIENTS.map((i) => i.id));
const recipeIds = new Set(RECIPES.map((r) => r.id));

export const equipmentSchema = z.enum(["plaques", "four", "micro-ondes", "air-fryer"]);
export const slotSchema = z.enum(["petit-dejeuner", "dejeuner", "diner"]);
export const dietSchema = z.enum(["omnivore", "sans-porc", "pescetarien", "vegetarien", "vegan"]);
export const allergenSchema = z.enum([
  "gluten",
  "lactose",
  "oeuf",
  "arachide",
  "fruits-a-coque",
  "soja",
  "poisson",
  "sesame",
  "moutarde",
  "celeri",
]);

export const temperatureSchema = z.enum(["chaud", "froid-midi", "froid", "indifferent"]);

/** Recette du catalogue public ou recette perso (« perso-xxxxxxxxxx »). */
const recipeIdSchema = z.string().refine((id) => recipeIds.has(id) || CUSTOM_RECIPE_ID.test(id), "Recette inconnue");

/**
 * Recette personnelle (« Mes recettes ») : uniquement des ingrédients du catalogue,
 * quantités PAR PORTION. Coût, calories, allergènes et régimes sont calculés.
 */
export const customRecipeSchema = z.object({
  id: z.string().regex(CUSTOM_RECIPE_ID),
  slug: z.string().regex(CUSTOM_RECIPE_ID),
  name: z.string().trim().min(2, "Donne un nom à ta recette.").max(60),
  description: z.string().trim().max(160),
  kind: z.enum(["petit-dejeuner", "plat"]),
  emoji: z.string().min(1).max(16),
  hue: z.number().int().min(0).max(360),
  prepMinutes: z.number().int().min(1).max(240),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  equipment: z.array(equipmentSchema).max(4),
  ingredients: z
    .array(
      z.object({
        id: z.string().refine((id) => ingredientIds.has(id), "Ingrédient inconnu"),
        qty: z.number().positive().max(5000),
        optional: z.boolean().optional(),
      }),
    )
    .min(1, "Ajoute au moins un ingrédient.")
    .max(20),
  steps: z.array(z.string().trim().min(1).max(400)).min(1, "Ajoute au moins une étape.").max(15),
  mealPrep: z.boolean().optional(),
  cold: z.boolean().optional(),
  tips: z.string().trim().max(300).optional(),
  custom: z.literal(true),
});

export const generatorInputSchema = z.object({
  budget: z.number().min(5, "Budget minimum : 5 €").max(500, "Budget maximum : 500 €"),
  people: z.number().int().min(1).max(8),
  slots: z.array(slotSchema).min(1, "Choisis au moins un repas par jour.").max(3),
  equipment: z.array(equipmentSchema).max(4),
  maxPrepMinutes: z.number().int().min(5).max(120),
  diet: dietSchema,
  allergens: z.array(allergenSchema).max(10),
  excludedIngredients: z
    .array(z.string().refine((id) => ingredientIds.has(id), "Ingrédient inconnu"))
    .max(60),
  stores: z.array(z.string().max(40)).max(10),
  pantry: z
    .array(z.string().refine((id) => ingredientIds.has(id), "Ingrédient inconnu"))
    .max(80),
  temperature: temperatureSchema.optional(),
  stock: z
    .array(
      z.object({
        id: z.string().refine((id) => ingredientIds.has(id), "Ingrédient inconnu"),
        qty: z.number().positive().max(100_000),
      }),
    )
    .max(80)
    .optional(),
  leftovers: z.boolean().optional(),
  likedRecipes: z.array(recipeIdSchema).max(300).optional(),
  dislikedRecipes: z.array(recipeIdSchema).max(300).optional(),
  days: z.number().int().min(2).max(7).optional(),
  members: z
    .array(z.object({ kind: z.enum(["adulte", "ado", "enfant", "petit"]), allergens: z.array(allergenSchema).max(10) }))
    .max(8)
    .optional(),
  customRecipes: z.array(customRecipeSchema).max(30).optional(),
  month: z.number().int().min(1).max(12).optional(),
}) satisfies z.ZodType<GeneratorInput>;

const shortId = z.string().regex(/^[a-z0-9]{1,24}$/);

/** Partage des frais (coloc, couple, famille). */
export const expenseSharingSchema = z
  .object({
    members: z.array(z.object({ id: shortId, name: z.string().trim().min(1).max(30) })).max(12),
    expenses: z
      .array(
        z.object({
          id: shortId,
          label: z.string().trim().min(1).max(80),
          amount: z.number().positive().max(10000),
          paidBy: shortId,
          split: z.array(shortId).min(1).max(12),
          date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          planId: z.string().max(80).optional(),
        }),
      )
      .max(500),
  })
  .refine((s) => {
    const ids = new Set(s.members.map((m) => m.id));
    return s.expenses.every((e) => ids.has(e.paidBy) && e.split.every((id) => ids.has(id)));
  }, "Membre inconnu dans une dépense.");

export const plannedMealSchema = z.object({
  day: z.number().int().min(0).max(6),
  slot: slotSchema,
  recipeId: recipeIdSchema,
  servings: z.number().int().min(1).max(8),
});

export const priceOverridesSchema = z.record(z.string(), z.number().min(0).max(1000));

export const generateRequestSchema = z.object({
  input: generatorInputSchema,
  seed: z.number().int().min(0).max(2 ** 31).optional(),
  overrides: priceOverridesSchema.optional(),
});

export const replaceRequestSchema = z
  .object({
    input: generatorInputSchema,
    meals: z.array(plannedMealSchema).min(1).max(21),
    mealIndex: z.number().int().min(0).max(20),
    overrides: priceOverridesSchema.optional(),
  })
  .refine((b) => mealsUseKnownRecipes(b.meals, b.input), "Recette perso inconnue dans ce menu.");

/** Les repas « perso » doivent avoir leur recette jointe au menu (input.customRecipes). */
export function mealsUseKnownRecipes(meals: { recipeId: string }[], input: Pick<GeneratorInput, "customRecipes">): boolean {
  const custom = new Set((input.customRecipes ?? []).map((r) => r.id));
  return meals.every((m) => recipeIds.has(m.recipeId) || custom.has(m.recipeId));
}

/** Basiques considérés comme déjà présents à la maison par défaut. */
export const DEFAULT_PANTRY = INGREDIENTS.filter((i) => i.pantry).map((i) => i.id);

export const DEFAULT_INPUT: GeneratorInput = {
  budget: 25,
  people: 1,
  slots: ["petit-dejeuner", "dejeuner", "diner"],
  equipment: ["plaques", "micro-ondes"],
  maxPrepMinutes: 30,
  diet: "omnivore",
  allergens: [],
  excludedIngredients: [],
  stores: [],
  pantry: DEFAULT_PANTRY,
  temperature: "chaud",
};

export const BUDGET_PRESETS = [15, 20, 25, 30, 40, 50] as const;
export const PREP_TIME_PRESETS = [10, 15, 20, 30, 45, 60] as const;
