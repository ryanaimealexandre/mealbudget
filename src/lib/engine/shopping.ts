import { CATEGORY_ORDER, getIngredient, getRecipe, packPrice } from "../catalog";
import type { GeneratorInput, Ingredient, PlannedMeal, PriceOverrides } from "../domain/types";
import { computePlanCosts, ownedQuantity, packsFor, quantityToBuy } from "./costing";

export type ShoppingItem = {
  ingredientId: string;
  name: string;
  category: Ingredient["category"];
  unit: Ingredient["unit"];
  /** Quantité totale nécessaire pour les repas de la semaine. */
  needed: number;
  /** Quantité déjà possédée et utilisée pour ces repas (0 si rien ; Infinity = basique de placard). */
  owned: number;
  /** Nombre de conditionnements conseillé. */
  packs: number;
  packSize: number;
  packLabel: string;
  packPrice: number;
  /** Le prix vient d'une saisie de l'utilisateur. */
  customPrice: boolean;
  /** Recettes qui utilisent cet ingrédient. */
  usedIn: string[];
};

export type ShoppingListData = {
  /** Produits à acheter, triés par rayon. */
  items: ShoppingItem[];
  /** Produits entièrement couverts par ce que l'utilisateur a déjà : rien à acheter, juste à vérifier. */
  pantryChecks: ShoppingItem[];
};

/** État modifiable par l'utilisateur pour un plan donné. */
export type ShoppingUserState = {
  checked: Record<string, boolean>;
  /** Nombre de conditionnements choisi par l'utilisateur. */
  packs: Record<string, number>;
  removed: Record<string, boolean>;
};

export const EMPTY_SHOPPING_STATE: ShoppingUserState = { checked: {}, packs: {}, removed: {} };

export function buildShoppingList(
  meals: PlannedMeal[],
  input: Pick<GeneratorInput, "pantry" | "stock" | "budget"> & Partial<Pick<GeneratorInput, "customRecipes">>,
  overrides?: PriceOverrides,
): ShoppingListData {
  const { needs } = computePlanCosts(meals, input, overrides);
  const usedIn = new Map<string, Set<string>>();
  for (const m of meals) {
    for (const { id: ri, optional } of getRecipe(m.recipeId).ingredients) {
      if (optional) continue;
      if (!usedIn.has(ri)) usedIn.set(ri, new Set());
      usedIn.get(ri)!.add(m.recipeId);
    }
  }

  const items: ShoppingItem[] = [];
  const pantryChecks: ShoppingItem[] = [];
  for (const [id, needed] of needs) {
    const ing = getIngredient(id);
    const owned = ownedQuantity(id, input);
    const toBuy = quantityToBuy(needed, owned);
    const item: ShoppingItem = {
      ingredientId: id,
      name: ing.name,
      category: ing.category,
      unit: ing.unit,
      needed,
      owned: owned === Infinity ? Infinity : Math.min(owned, needed),
      packs: packsFor(toBuy, ing.pack.size),
      packSize: ing.pack.size,
      packLabel: ing.pack.label,
      packPrice: packPrice(ing, overrides),
      customPrice: overrides?.[id] !== undefined,
      usedIn: [...(usedIn.get(id) ?? [])],
    };
    (toBuy <= 1e-9 ? pantryChecks : items).push(item);
  }

  const order = (c: Ingredient["category"]) => CATEGORY_ORDER.indexOf(c);
  const sorter = (a: ShoppingItem, b: ShoppingItem) =>
    order(a.category) - order(b.category) || a.name.localeCompare(b.name, "fr");
  items.sort(sorter);
  pantryChecks.sort(sorter);
  return { items, pantryChecks };
}


/** Totaux de la liste en tenant compte des modifications de l'utilisateur. */
export function shoppingTotals(list: ShoppingListData, state: ShoppingUserState) {
  let total = 0;
  let checkedTotal = 0;
  let count = 0;
  let checkedCount = 0;
  for (const item of list.items) {
    if (state.removed[item.ingredientId]) continue;
    const packs = state.packs[item.ingredientId] ?? item.packs;
    const line = packs * item.packPrice;
    total += line;
    count++;
    if (state.checked[item.ingredientId]) {
      checkedTotal += line;
      checkedCount++;
    }
  }
  return {
    total: Math.round(total * 100) / 100,
    checkedTotal: Math.round(checkedTotal * 100) / 100,
    count,
    checkedCount,
    progress: count === 0 ? 0 : checkedCount / count,
  };
}
