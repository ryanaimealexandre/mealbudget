import type { GeneratorInput, MealSlot, PlannedMeal } from "../domain/types";
import { candidateIndex, SLOT_KIND, SLOT_ORDER, type EngineContext } from "./context";
import { leftoverSourceIndex, leftoversEnabled } from "./leftovers";

/**
 * État incrémental d'un plan de repas.
 *
 * Le coût du panier est calculé par CONDITIONNEMENT ENTIER (on n'achète pas
 * 130 g de tomates concassées mais une boîte de 400 g). C'est ce qui pousse
 * naturellement le moteur à réutiliser les mêmes ingrédients sur plusieurs
 * repas : la 2e et la 3e utilisation d'une boîte déjà achetée sont "gratuites".
 */

/**
 * Créneau à remplir. `leftoverDay` : le plat est cuisiné en double et ses restes
 * sont mangés au déjeuner de ce jour-là (mode « restes du lendemain »).
 */
export type Slot = { day: number; slot: MealSlot; leftoverDay?: number };

/** Poids de l'objectif (en euros "équivalents"). */
export const WEIGHTS = {
  /** Chaque euro au-delà du budget coûte 1 € + cette pénalité. */
  overBudget: 2,
  /** Pénalité supplémentaire par euro au-delà du budget réel (la cible est à 97 %). */
  overRealBudget: 10,
  /**
   * Poids d'un euro économisé SOUS le budget. Inférieur à 1 : le moteur reste économe,
   * mais n'échange plus toute la variété du menu contre quelques centimes.
   */
  savings: 0.4,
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
  /**
   * Bonus (en euros équivalents) par repas d'une recette aimée. Inférieur à la
   * pénalité de répétition : un favori revient plus souvent, sans tourner en boucle.
   */
  liked: 0.35,
  /**
   * Amplitude maximale du bonus de nouveauté tiré au hasard pour chaque recette à chaque
   * génération. Faible devant la pénalité de dépassement : la variété ne fait jamais
   * sortir du budget, elle départage des menus de coût proche.
   */
  novelty: 0.8,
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
  /** Bonus des recettes aimées (valeur négative). */
  preference = 0;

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
    for (const s of slots) {
      this.dayTarget[s.day] += KCAL_TARGET[s.slot];
      if (s.leftoverDay !== undefined) this.dayTarget[s.leftoverDay] += KCAL_TARGET.dejeuner;
    }
    for (let d = 0; d < 7; d++) this.kcalPenalty += this.dayPenalty(d);
    // Au départ, rien n'est utilisé : tout le stock est « inutilisé ».
    for (let i = 0; i < ctx.owned.length; i++) this.stockUnused += this.ingredientStockUnused(i, 0);

    const count = (kind: "petit-dejeuner" | "plat") =>
      slots.reduce((n, s) => n + (SLOT_KIND[s.slot] === kind ? (s.leftoverDay !== undefined ? 2 : 1) : 0), 0);
    const pool = (kind: "petit-dejeuner" | "plat") => Math.max(ctx.pools[kind].length, 1);
    const dayCount = new Set(slots.flatMap((s) => (s.leftoverDay !== undefined ? [s.day, s.leftoverDay] : [s.day]))).size;
    this.baseLimit = Math.max(2, Math.round((4 * dayCount) / 7));
    // Si le choix de recettes est très restreint, on autorise plus de répétitions.
    this.minMaxUses = {
      plat: Math.ceil(count("plat") / pool("plat")),
      "petit-dejeuner": Math.ceil(count("petit-dejeuner") / pool("petit-dejeuner")),
    };
  }

  private readonly minMaxUses: Record<"petit-dejeuner" | "plat", number>;
  /** Repas avec le même féculent tolérés avant pénalité : 4 sur 7 jours, moins pour un menu plus court. */
  private baseLimit = 4;

  /** Index du repas (dans le menu d'origine) correspondant à chaque créneau, si construit par `fromMeals`. */
  slotMeal: number[] = [];
  /** Créneau correspondant à chaque repas du menu d'origine (un reste pointe vers son dîner). */
  mealSlot: number[] = [];

  /** Nombre de repas couverts par un créneau : 2 si le plat est cuisiné en double pour le lendemain. */
  weight(slotIndex: number): number {
    return this.slots[slotIndex].leftoverDay !== undefined ? 2 : 1;
  }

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
    const w = this.weight(slotIndex);
    for (const { i, q } of c.ings) this.changeNeed(i, sign * q * this.servings * w);

    const k = this.uses[candidate];
    const nk = k + sign * w;
    this.variety += this.varietyOf(c.kind, nk) - this.varietyOf(c.kind, k);
    this.uses[candidate] = nk;

    if (c.kind === "plat" && c.base >= 0) {
      const b = this.baseCount[c.base];
      const nb = b + sign * w;
      this.variety += (Math.max(0, nb - this.baseLimit) - Math.max(0, b - this.baseLimit)) * WEIGHTS.sameBase;
      this.baseCount[c.base] = nb;
    }

    this.temperaturePenalty += sign * this.temperatureMismatch(slotIndex, c);
    if (c.liked) this.preference -= sign * WEIGHTS.liked * w;
    this.preference -= sign * c.novelty * w;
    this.preference -= sign * c.season * w;

    const s = this.slots[slotIndex];
    for (const d of s.leftoverDay !== undefined ? [s.day, s.leftoverDay] : [s.day]) {
      this.kcalPenalty -= this.dayPenalty(d);
      this.dayKcal[d] += sign * c.kcalPerPortion * this.servings;
      this.kcalPenalty += this.dayPenalty(d);
    }
  }

  // ───────── Objectif & contraintes ─────────

  objective(): number {
    return this.costTerms() + this.qualityTerms();
  }

  /** Part « prix » de l'objectif : coût du panier et pénalités de dépassement. */
  costTerms(): number {
    // Marge de sécurité : on vise 3 % sous le budget pour absorber l'imprécision des prix indicatifs.
    const target = this.ctx.input.budget * 0.97;
    const over = Math.max(0, this.shoppingCost - target);
    // Au-delà du budget réel (et pas seulement de la cible), la pénalité devient très forte :
    // les bonus de variété ne doivent jamais faire dépasser le budget de l'utilisateur.
    const overReal = Math.max(0, this.shoppingCost - this.ctx.input.budget);
    // Mode variété : plafond de dépense fixé à partir du menu le plus économique.
    const overCap = Math.max(0, this.shoppingCost - this.ctx.costCap);
    return (
      Math.min(this.shoppingCost, target) * this.ctx.savingsWeight +
      over * (1 + WEIGHTS.overBudget) +
      overReal * WEIGHTS.overRealBudget +
      overCap * (1 + WEIGHTS.overBudget)
    );
  }

  /** Tout le reste : gaspillage, répétitions, calories, chaud/froid, stock, préférences. */
  qualityTerms(): number {
    return (
      this.wasteValue * WEIGHTS.waste +
      this.variety +
      this.kcalPenalty +
      this.temperaturePenalty +
      this.stockUnused +
      this.preference
    );
  }

  /** Une recette peut-elle être placée sur ce créneau (hors objectif) ? */
  allowed(slotIndex: number, candidate: number): boolean {
    const c = this.ctx.candidates[candidate];
    const s = this.slots[slotIndex];
    if (c.kind !== SLOT_KIND[s.slot]) return false;
    const current = this.assignment[slotIndex];
    const w = this.weight(slotIndex);
    const uses = this.uses[candidate] - (current === candidate ? w : 0);
    if (uses + w > this.maxUsesOf(candidate)) return false;
    // Pas deux fois le même plat le même jour (restes du lendemain compris).
    const days = s.leftoverDay !== undefined ? [s.day, s.leftoverDay] : [s.day];
    for (let j = 0; j < this.slots.length; j++) {
      if (j === slotIndex || this.assignment[j] !== candidate) continue;
      const o = this.slots[j];
      if (days.includes(o.day) || (o.leftoverDay !== undefined && days.includes(o.leftoverDay))) return false;
    }
    return true;
  }

  /** Menu de la semaine (les restes du lendemain deviennent des déjeuners), trié par jour puis repas. */
  toMeals(): PlannedMeal[] {
    const meals: PlannedMeal[] = [];
    this.slots.forEach((s, j) => {
      const recipeId = this.ctx.candidates[this.assignment[j]].recipe.id;
      meals.push({ day: s.day, slot: s.slot, recipeId, servings: this.servings });
      if (s.leftoverDay !== undefined) meals.push({ day: s.leftoverDay, slot: "dejeuner", recipeId, servings: this.servings });
    });
    return meals.sort((a, b) => a.day - b.day || SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot));
  }

  /**
   * Reconstruit un état à partir de repas existants. En mode restes, le déjeuner
   * identique au dîner de la veille est rattaché à ce dîner (un seul créneau).
   */
  static fromMeals(ctx: EngineContext, meals: PlannedMeal[], servings: number): PlanState {
    const leftovers = leftoversEnabled(ctx.input);
    const sourceOf = meals.map((_, i) => (leftovers ? leftoverSourceIndex(meals, i, ctx.input) : -1));
    const slots: Slot[] = [];
    const slotMeal: number[] = [];
    const mealSlot = new Array<number>(meals.length).fill(-1);
    meals.forEach((m, i) => {
      if (sourceOf[i] >= 0) return;
      const target = sourceOf.indexOf(i);
      mealSlot[i] = slots.length;
      slotMeal.push(i);
      slots.push(target >= 0 ? { day: m.day, slot: m.slot, leftoverDay: meals[target].day } : { day: m.day, slot: m.slot });
    });
    sourceOf.forEach((src, i) => {
      if (src >= 0) mealSlot[i] = mealSlot[src];
    });
    // Ajoute d'abord les recettes inconnues du contexte pour dimensionner `uses`.
    const idxs = slotMeal.map((i) => candidateIndex(ctx, meals[i].recipeId));
    const state = new PlanState(ctx, slots, servings);
    state.slotMeal = slotMeal;
    state.mealSlot = mealSlot;
    idxs.forEach((c, j) => state.set(j, c));
    return state;
  }
}
