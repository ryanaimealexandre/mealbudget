import type { Recipe } from "../domain/types";

/**
 * Registre des recettes personnelles (« Mes recettes »).
 *
 * Elles ne font pas partie du catalogue public : leur définition arrive avec les
 * données de l'utilisateur (navigateur) ou avec le menu envoyé à l'API
 * (GeneratorInput.customRecipes). Les identifiants sont aléatoires
 * (« perso-xxxxxxxxxx »), donc sans collision entre utilisateurs ; côté serveur,
 * le registre est borné pour ne pas grossir indéfiniment.
 */

export const CUSTOM_RECIPE_ID = /^perso-[a-z0-9]{10}$/;
const MAX_ENTRIES = 5000;
const registry = new Map<string, Recipe>();

export function isCustomRecipeId(id: string): boolean {
  return CUSTOM_RECIPE_ID.test(id);
}

export function registerCustomRecipes(recipes: readonly Recipe[] | undefined): void {
  if (!recipes) return;
  for (const r of recipes) {
    if (!isCustomRecipeId(r.id)) continue;
    registry.delete(r.id);
    registry.set(r.id, { ...r, custom: true });
  }
  while (registry.size > MAX_ENTRIES) {
    const oldest = registry.keys().next().value;
    if (oldest === undefined) break;
    registry.delete(oldest);
  }
}

export function findCustomRecipe(id: string): Recipe | undefined {
  return registry.get(id);
}

export function newCustomRecipeId(): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(10);
  globalThis.crypto.getRandomValues(bytes);
  return `perso-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}
