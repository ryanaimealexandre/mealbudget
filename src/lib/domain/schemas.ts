import { z } from "zod";
import { INGREDIENTS } from "../catalog/ingredients";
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
  likedRecipes: z.array(z.string().refine((id) => recipeIds.has(id), "Recette inconnue")).max(300).optional(),
  dislikedRecipes: z.array(z.string().refine((id) => recipeIds.has(id), "Recette inconnue")).max(300).optional(),
  days: z.number().int().min(2).max(7).optional(),
  members: z
    .array(z.object({ kind: z.enum(["adulte", "ado", "enfant", "petit"]), allergens: z.array(allergenSchema).max(10) }))
    .max(8)
    .optional(),
}) satisfies z.ZodType<GeneratorInput>;

export const plannedMealSchema = z.object({
  day: z.number().int().min(0).max(6),
  slot: slotSchema,
  recipeId: z.string().refine((id) => recipeIds.has(id), "Recette inconnue"),
  servings: z.number().int().min(1).max(8),
});

export const priceOverridesSchema = z.record(z.string(), z.number().min(0).max(1000));

export const generateRequestSchema = z.object({
  input: generatorInputSchema,
  seed: z.number().int().min(0).max(2 ** 31).optional(),
  overrides: priceOverridesSchema.optional(),
});

export const replaceRequestSchema = z.object({
  input: generatorInputSchema,
  meals: z.array(plannedMealSchema).min(1).max(21),
  mealIndex: z.number().int().min(0).max(20),
  overrides: priceOverridesSchema.optional(),
});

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
