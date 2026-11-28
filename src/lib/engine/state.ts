import type { GeneratorInput, MealSlot, PlannedMeal } from "../domain/types";
import { candidateIndex, SLOT_KIND, type EngineContext } from "./context";

/**
 * État incrémental d'un plan de repas.
 *
 * Le coût du panier est calculé par CONDITIONNEMENT ENTIER (on n'achète pas
 * 130 g de tomates concassées mais une boîte de 400 g). C'est ce qui pousse
 * naturellement le moteur à réutiliser les mêmes ingrédients sur plusieurs
 * repas : la 2e et la 3e utilisation d'une boîte déjà achetée sont "gratuites".
 */

export type Slot = { day: number; slot: MealSlot };

/** Poids de l'objectif (en euros "équivalents"). */
export const WEIGHTS = {
  /** Chaque euro au-delà du budget coûte 1 € + cette pénalité. */
  overBudget: 2,
  /** Part de la valeur des produits périssables non consommés comptée comme gaspillage. */
  waste: 0.35,
  /** Pénalité de répétition d'un plat principal (par répétition). */
  repeatMain: 0.45,
  /** Pénalité supplémentaire au-delà de 2 occurrences (plats « meal prep » uniquement). */
  repeatMainExtra: 0.6,
  /** Pénalité de répétition d'un petit-déjeuner au-delà de 3 occurrences. */
  repeatBreakfast: 0.2,
  /** Pénalité par plat principal au-delà de 4 repas avec le même féculent (pâtes, riz…). */
  sameBase: 0.55,
  /** Pénalité par kcal manquante (par personne et par jour) sous l'objectif. */
  kcalDeficit: 0.004,
  /**
   * Pénalité par plat principal qui ne respecte pas la préférence chaud / froid.
   * Forte, mais pas absolue : si le budget ne permet pas autrement, le moteur
   * peut encore placer un plat « hors préférence » plutôt que dépasser le budget.
   */
  temperature: 1.6,
  /**
   * Part de la valeur du stock de l'utilisateur laissée inutilisée, comptée comme
   * perte : pousse le moteur à construire le menu autour de ce qui est déjà là.
   * Les produits frais (périssables) comptent pleinement, les autres un peu.
   */
  stockUnused: 1.5,
  stockUnusedNonPerishable: 0.25,
} as const;

/** Le créneau attend-il un plat froid ? `null` = aucune préférence. */
export function wantsCold(input: GeneratorInput, slot: MealSlot): boolean | null {
  switch (input.temperature ?? "indifferent") {
    case "chaud":
      return false;
    case "froid":
      return true;
    case "froid-midi":
      return slot === "dejeuner";
    default:
      return null;
  }
}

const KCAL_TARGET: Record<MealSlot, number> = {
  "petit-dejeuner": 350,
  dejeuner: 600,
  diner: 600,
};

export class PlanState {
  readonly ctx: EngineContext;
  readonly slots: Slot[];
  readonly servings: number;
  readonly assignment: Int32Array;
  readonly need: Float64Array;
  readonly uses: Int32Array;
  readonly dayKcal: Float64Array;
  readonly dayTarget: Float64Array;
  readonly baseCount: Int32Array;

  shoppingCost = 0;
  wasteValue = 0;
  variety = 0;
  kcalPenalty = 0;
  temperaturePenalty = 0;
  /** Valeur (pondérée) du stock de l'utilisateur non utilisée par le plan. */
  stockUnused = 0;

  constructor(ctx: EngineContext, slots: Slot[], servings: number) {
    this.ctx = ctx;
    this.slots = slots;
    this.servings = servings;
    this.assignment = new Int32Array(slots.length).fill(-1);
    this.need = new Float64Array(ctx.ingredientIds.length);
    this.uses = new Int32Array(Math.max(ctx.candidates.length, 1) + 64);
    this.dayKcal = new Float64Array(7);
    this.dayTarget = new Float64Array(7);
    this.baseCount = new Int32Array(32);
    for (const s of slots) this.dayTarget[s.day] += KCAL_TARGET[s.slot];
    for (let d = 0; d < 7; d++) this.kcalPenalty += this.dayPenalty(d);
    // Au départ, rien n'est utilisé : tout le stock est « inutilisé ».
    for (let i = 0; i < ctx.owned.length; i++) this.stockUnused += this.ingredientStockUnused(i, 0);

    const count = (kind: "petit-dejeuner" | "plat") => slots.filter((s) => SLOT_KIND[s.slot] === kind).length;
    const pool = (kind: "petit-dejeuner" | "plat") => Math.max(ctx.pools[kind].length, 1);
    // Si le choix de recettes est très restreint, on autorise plus de répétitions.
    this.minMaxUses = {
      plat: Math.ceil(count("plat") / pool("plat")),
      "petit-dejeuner": Math.ceil(count("petit-dejeuner") / pool("petit-dejeuner")),
    };
  }

  private readonly minMaxUses: Record<"petit-dejeuner" | "plat", number>;

  /**
   * Nombre maximal d'occurrences d'une recette dans la semaine :
   *  - plat classique : 2 ;
   *  - plat « meal prep » (cuisiné en grande quantité) : 3 ;
   *  - petit-déjeuner : 7.
   */
  maxUsesOf(candidate: number): number {
    const c = this.ctx.candidates[candidate];
    const base = c.kind === "petit-dejeuner" ? 7 : c.recipe.mealPrep ? 3 : 2;
    return Math.max(base, this.minMaxUses[c.kind]);
  }

  // ───────── Coûts unitaires ─────────

  /** Coût des conditionnements à acheter, une fois déduit ce que l'utilisateur possède. */
  private ingredientCost(i: number, need: number): number {
    const toBuy = need - this.ctx.owned[i];
    if (toBuy <= 1e-9) return 0;
    return Math.ceil(toBuy / this.ctx.packSize[i] - 1e-6) * this.ctx.packPrice[i];
  }

  /** Reste périssable des conditionnements ACHETÉS (gaspillage). */
  private ingredientWaste(i: number, need: number): number {
    if (!this.ctx.perishable[i]) return 0;
    const toBuy = need - this.ctx.owned[i];
    if (toBuy <= 1e-9) return 0;
    const size = this.ctx.packSize[i];
    const packs = Math.ceil(toBuy / size - 1e-6);
    return ((packs * size - toBuy) / size) * this.ctx.packPrice[i];
  }

  /** Valeur pondérée du stock de l'utilisateur que le plan n'utilise pas. */
  private ingredientStockUnused(i: number, need: number): number {
    const owned = this.ctx.owned[i];
    if (owned <= 0 || owned === Infinity) return 0;
    const unused = Math.max(0, owned - need);
    const factor = this.ctx.perishable[i] ? WEIGHTS.stockUnused : WEIGHTS.stockUnusedNonPerishable;
    return (unused / this.ctx.packSize[i]) * this.ctx.packPrice[i] * factor;
  }

  private varietyOf(kind: "petit-dejeuner" | "plat", k: number): number {
    if (kind === "plat") {
      return Math.max(0, k - 1) * WEIGHTS.repeatMain + Math.max(0, k - 2) * WEIGHTS.repeatMainExtra;
    }
    return Math.max(0, k - 3) * WEIGHTS.repeatBreakfast;
  }

  private temperatureMismatch(slotIndex: number, c: { kind: string; recipe: { cold?: boolean } }): number {
    if (c.kind !== "plat") return 0;
    const cold = wantsCold(this.ctx.input, this.slots[slotIndex].slot);
    if (cold === null) return 0;
    return Boolean(c.recipe.cold) === cold ? 0 : WEIGHTS.temperature;
  }

  private dayPenalty(d: number): number {
    const perPerson = this.dayKcal[d] / this.servings;
    return Math.max(0, this.dayTarget[d] - perPerson) * WEIGHTS.kcalDeficit;
  }

  // ───────── Modifications incrémentales ─────────

  private changeNeed(i: number, delta: number) {
    const before = this.need[i];
    const after = Math.max(0, before + delta);
    this.shoppingCost += this.ingredientCost(i, after) - this.ingredientCost(i, before);
    this.wasteValue += this.ingredientWaste(i, after) - this.ingredientWaste(i, before);
    this.stockUnused += this.ingredientStockUnused(i, after) - this.ingredientStockUnused(i, before);
    this.need[i] = after;
  }

  set(slotIndex: number, candidate: number) {
    const prev = this.assignment[slotIndex];
    if (prev === candidate) return;
    if (prev >= 0) this.apply(slotIndex, prev, -1);
    this.assignment[slotIndex] = candidate;
    if (candidate >= 0) this.apply(slotIndex, candidate, +1);
  }

  private apply(slotIndex: number, candidate: number, sign: 1 | -1) {
    const c = this.ctx.candidates[candidate];
    for (const { i, q } of c.ings) this.changeNeed(i, sign * q * this.servings);

    const k = this.uses[candidate];
    const nk = k + sign;
    this.variety += this.varietyOf(c.kind, nk) - this.varietyOf(c.kind, k);
    this.uses[candidate] = nk;

    if (c.kind === "plat" && c.base >= 0) {
      const b = this.baseCount[c.base];
      const nb = b + sign;
      this.variety += (Math.max(0, nb - 4) - Math.max(0, b - 4)) * WEIGHTS.sameBase;
      this.baseCount[c.base] = nb;
    }

    this.temperaturePenalty += sign * this.temperatureMismatch(slotIndex, c);

    const d = this.slots[slotIndex].day;
    this.kcalPenalty -= this.dayPenalty(d);
    this.dayKcal[d] += sign * c.kcalPerPortion * this.servings;
    this.kcalPenalty += this.dayPenalty(d);
  }

  // ───────── Objectif & contraintes ─────────

  objective(): number {
    // Marge de sécurité : on vise 3 % sous le budget pour absorber l'imprécision des prix indicatifs.
    const target = this.ctx.input.budget * 0.97;
    const over = Math.max(0, this.shoppingCost - target);
    return (
      this.shoppingCost +
      over * WEIGHTS.overBudget +
      this.wasteValue * WEIGHTS.waste +
      this.variety +
      this.kcalPenalty +
      this.temperaturePenalty +
      this.stockUnused
    );
  }

  /** Une recette peut-elle être placée sur ce créneau (hors objectif) ? */
  allowed(slotIndex: number, candidate: number): boolean {
    const c = this.ctx.candidates[candidate];
    const s = this.slots[slotIndex];
    if (c.kind !== SLOT_KIND[s.slot]) return false;
    const current = this.assignment[slotIndex];
    const uses = this.uses[candidate] - (current === candidate ? 1 : 0);
    if (uses >= this.maxUsesOf(candidate)) return false;
    // Pas deux fois le même plat le même jour.
    for (let j = 0; j < this.slots.length; j++) {
      if (j !== slotIndex && this.slots[j].day === s.day && this.assignment[j] === candidate) return false;
    }
    return true;
  }

  toMeals(): PlannedMeal[] {
    return this.slots.map((s, j) => ({
      day: s.day,
      slot: s.slot,
      recipeId: this.ctx.candidates[this.assignment[j]].recipe.id,
      servings: this.servings,
    }));
  }

  /** Reconstruit un état à partir de repas existants. */
  static fromMeals(ctx: EngineContext, meals: PlannedMeal[], servings: number): PlanState {
    // Ajoute d'abord les recettes inconnues du contexte pour dimensionner `uses`.
    const idxs = meals.map((m) => candidateIndex(ctx, m.recipeId));
    const state = new PlanState(ctx, meals.map((m) => ({ day: m.day, slot: m.slot })), servings);
    idxs.forEach((c, j) => state.set(j, c));
    return state;
  }
}
