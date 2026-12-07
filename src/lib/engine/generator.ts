import type { GeneratorInput, PlannedMeal, PlanSummary, PriceOverrides } from "../domain/types";
import { buildContext, SLOT_KIND, SLOT_ORDER, type EngineContext } from "./context";
import { computePlanCosts } from "./costing";
import { leftoversEnabled } from "./leftovers";
import { createRng, shuffle, type Rng } from "./rng";
import { PlanState, WEIGHTS, type Slot } from "./state";

/**
 * Mode variété : part de la marge de budget (cible − coût du menu le plus économique)
 * que le moteur peut utiliser pour varier les plats, avec un minimum en euros.
 */
const VARIETY_HEADROOM_SHARE = 0.35;
const VARIETY_MIN_ALLOWANCE = 1.5;
/** Dégradation maximale tolérée sur la qualité hors prix (gaspillage, calories, répétitions…). */
const VARIETY_QUALITY_TOLERANCE = 1.5;

/** Active (graine + plafond de dépense) ou coupe (null) le mode variété. */
function setVarietyMode(ctx: EngineContext, mode: { seed: number; cap: number } | null) {
  const rng = mode ? createRng(mode.seed * 7919 + 13) : null;
  for (const c of ctx.candidates) c.novelty = rng ? rng() * WEIGHTS.novelty : 0;
  ctx.savingsWeight = mode ? WEIGHTS.savings : 1;
  ctx.costCap = mode ? mode.cap : Number.POSITIVE_INFINITY;
}

export type GenerateOptions = {
  seed?: number;
  overrides?: PriceOverrides;
  /** Nombre de redémarrages aléatoires (qualité vs temps de calcul). */
  restarts?: number;
  /** Itérations de la recherche locale itérée. */
  iterations?: number;
  /**
   * Cherche aussi une variante plus variée du menu (environ 2 fois plus de calcul).
   * Activé pour les menus générés par les utilisateurs ; désactivé par défaut pour les
   * exemples publiés, qui doivent montrer le panier le plus économique.
   */
  variety?: boolean;
};

export type GenerateResult =
  | { ok: true; meals: PlannedMeal[]; summary: PlanSummary; warnings: string[]; seed: number }
  | { ok: false; error: string };

/** Nombre de jours du menu (7 par défaut, moins en mode « fin de mois »). */
export function planDays(input: Pick<GeneratorInput, "days">): number {
  return Math.min(7, Math.max(1, Math.round(input.days ?? 7)));
}

function buildSlots(input: GeneratorInput): Slot[] {
  const slots: Slot[] = [];
  const chosen = SLOT_ORDER.filter((s) => input.slots.includes(s));
  const leftovers = leftoversEnabled(input);
  const days = planDays(input);
  for (let day = 0; day < days; day++) {
    for (const slot of chosen) {
      // Restes : le déjeuner (sauf lundi) reprend le dîner de la veille, cuisiné en double.
      if (leftovers && slot === "dejeuner" && day > 0) continue;
      slots.push(leftovers && slot === "diner" && day < days - 1 ? { day, slot, leftoverDay: day + 1 } : { day, slot });
    }
  }
  return slots;
}

/** Construction gloutonne randomisée : chaque créneau prend l'une des meilleures options. */
function greedy(state: PlanState, rng: Rng) {
  const order = shuffle(
    state.slots.map((_, j) => j),
    rng,
  );
  for (const j of order) {
    const kind = SLOT_KIND[state.slots[j].slot];
    const scored: { c: number; v: number }[] = [];
    for (const c of state.ctx.pools[kind]) {
      if (!state.allowed(j, c)) continue;
      state.set(j, c);
      scored.push({ c, v: state.objective() });
    }
    state.set(j, -1);
    if (scored.length === 0) throw new Error("NO_CANDIDATE");
    scored.sort((a, b) => a.v - b.v);
    const r = rng();
    const pick = r < 0.55 || scored.length === 1 ? 0 : r < 0.82 || scored.length === 2 ? 1 : 2;
    state.set(j, scored[Math.min(pick, scored.length - 1)].c);
  }
}

/** Recherche locale : remplace un repas tant que cela améliore l'objectif. */
function improve(state: PlanState, rng: Rng, maxPasses = 6) {
  for (let pass = 0; pass < maxPasses; pass++) {
    let improved = false;
    const order = shuffle(
      state.slots.map((_, j) => j),
      rng,
    );
    for (const j of order) {
      const kind = SLOT_KIND[state.slots[j].slot];
      const current = state.assignment[j];
      let best = current;
      let bestV = state.objective();
      for (const c of state.ctx.pools[kind]) {
        if (c === current || !state.allowed(j, c)) continue;
        state.set(j, c);
        const v = state.objective();
        if (v < bestV - 1e-6) {
          bestV = v;
          best = c;
        }
      }
      state.set(j, best);
      if (best !== current) improved = true;
    }
    if (!improved) break;
  }
}

/**
 * Mouvement « par groupe » : remplace TOUTES les occurrences d'une recette par
 * une autre. Indispensable pour sortir des optimums locaux, car retirer une
 * seule occurrence d'un plat n'économise rien tant que l'autre occurrence
 * utilise encore les mêmes produits.
 */
function swapRecipes(state: PlanState) {
  let improved = false;
  const used = [...new Set(Array.from(state.assignment).filter((c) => c >= 0))];
  for (const from of used) {
    const slotsOf = state.slots.map((_, j) => j).filter((j) => state.assignment[j] === from);
    if (slotsOf.length === 0) continue;
    const weight = slotsOf.reduce((n, j) => n + state.weight(j), 0);
    const kind = state.ctx.candidates[from].kind;
    let best = from;
    let bestV = state.objective();
    for (const to of state.ctx.pools[kind]) {
      if (to === from || state.uses[to] + weight > state.maxUsesOf(to)) continue;
      let ok = true;
      for (const j of slotsOf) {
        if (!state.allowed(j, to)) {
          ok = false;
          break;
        }
        state.set(j, to);
      }
      if (ok) {
        const v = state.objective();
        if (v < bestV - 1e-6) {
          bestV = v;
          best = to;
        }
      }
      for (const j of slotsOf) state.set(j, from);
    }
    if (best !== from) {
      for (const j of slotsOf) state.set(j, best);
      improved = true;
    }
  }
  return improved;
}

/** Réaffecte aléatoirement `k` créneaux (en respectant les contraintes). */
function perturb(state: PlanState, rng: Rng, k: number) {
  for (let t = 0; t < k; t++) {
    const j = Math.floor(rng() * state.slots.length);
    const pool = state.ctx.pools[SLOT_KIND[state.slots[j].slot]].filter((c) => state.allowed(j, c));
    if (pool.length > 0) state.set(j, pool[Math.floor(rng() * pool.length)]);
  }
}

/**
 * Phase de « réparation » : si le meilleur plan dépasse encore le budget, on
 * applique les remplacements qui font baisser le panier, du plus rentable au
 * moins rentable, jusqu'à repasser sous le budget (ou ne plus rien trouver).
 */
function repairBudget(state: PlanState, maxSteps = 12) {
  const budget = state.ctx.input.budget;
  for (let step = 0; step < maxSteps && state.shoppingCost > budget + 1e-6; step++) {
    const base = state.shoppingCost;
    let best: { j: number; c: number; saving: number } | null = null;
    for (let j = 0; j < state.slots.length; j++) {
      const current = state.assignment[j];
      for (const c of state.ctx.pools[SLOT_KIND[state.slots[j].slot]]) {
        if (c === current || !state.allowed(j, c)) continue;
        state.set(j, c);
        const saving = base - state.shoppingCost;
        if (saving > 0.01 && (!best || saving > best.saving)) best = { j, c, saving };
      }
      state.set(j, current);
    }
    if (!best) break;
    state.set(best.j, best.c);
  }
}

function describeMissing(ctx: EngineContext, input: GeneratorInput): string | null {
  const needsBreakfast = input.slots.includes("petit-dejeuner");
  const needsMain = input.slots.includes("dejeuner") || input.slots.includes("diner");
  if (needsMain && ctx.pools.plat.length === 0) {
    return "Aucun plat ne correspond à tes critères. Essaie d'ajouter un équipement, d'augmenter le temps de préparation ou de retirer des exclusions.";
  }
  if (needsBreakfast && ctx.pools["petit-dejeuner"].length === 0) {
    return "Aucun petit-déjeuner ne correspond à tes critères. Essaie de désactiver le petit-déjeuner ou d'assouplir tes exclusions.";
  }
  return null;
}

export function generatePlan(input: GeneratorInput, options: GenerateOptions = {}): GenerateResult {
  if (input.slots.length === 0) return { ok: false, error: "Choisis au moins un repas par jour." };
  const seed = options.seed ?? 1;
  const overrides = options.overrides ?? {};
  const ctx = buildContext(input, overrides);
  const missing = describeMissing(ctx, input);
  if (missing) return { ok: false, error: missing };

  const slots = buildSlots(input);
  const restarts = options.restarts ?? 10;
  const iterations = options.iterations ?? 70;

  /** Gloutons randomisés + recherche locale itérée ; renvoie le meilleur plan trouvé. */
  const search = (rng: Rng): PlannedMeal[] | null => {
    const localSearch = (state: PlanState) => {
      for (let round = 0; round < 4; round++) {
        improve(state, rng);
        if (!swapRecipes(state)) break;
      }
    };
    // 1) Plusieurs constructions gloutonnes randomisées + recherche locale.
    let best: { meals: PlannedMeal[]; value: number } | null = null;
    for (let r = 0; r < restarts; r++) {
      const state = new PlanState(ctx, slots, input.people);
      try {
        greedy(state, rng);
      } catch {
        continue;
      }
      localSearch(state);
      const value = state.objective();
      if (!best || value < best.value) best = { meals: state.toMeals(), value };
    }
    if (!best) return null;
    // 2) Recherche locale itérée : on perturbe quelques repas du meilleur plan
    //    puis on ré-optimise ; on garde le résultat s'il est meilleur.
    for (let it = 0; it < iterations; it++) {
      const state = PlanState.fromMeals(ctx, best.meals, input.people);
      perturb(state, rng, 2 + Math.floor(rng() * 4));
      localSearch(state);
      const value = state.objective();
      if (value < best.value - 1e-6) best = { meals: state.toMeals(), value };
    }
    return best.meals;
  };

  // Passe A : le menu le plus économique (stock, gaspillage, calories et budget compris).
  setVarietyMode(ctx, null);
  let chosen = search(createRng(seed));
  if (!chosen) {
    return { ok: false, error: "Pas assez de recettes différentes pour remplir la semaine avec ces critères. Assouplis un critère." };
  }

  // Passe B : une variante plus variée. Chaque recette reçoit un petit bonus aléatoire et le
  // moteur peut utiliser une partie de la marge de budget restante. La variante n'est retenue
  // que si elle reste sous ce plafond, utilise autant le stock et ne dégrade pas le reste
  // (gaspillage, calories, répétitions, préférences) selon l'objectif d'origine.
  if (options.variety) {
    const a = PlanState.fromMeals(ctx, chosen, input.people);
    const target = input.budget * 0.97;
    if (a.shoppingCost < target) {
      const cap = Math.min(target, a.shoppingCost + Math.max(VARIETY_MIN_ALLOWANCE, (target - a.shoppingCost) * VARIETY_HEADROOM_SHARE));
      setVarietyMode(ctx, { seed, cap });
      const varied = search(createRng(seed + 1));
      setVarietyMode(ctx, null);
      if (varied) {
        const b = PlanState.fromMeals(ctx, varied, input.people);
        const keepsStock = b.stockUnused <= a.stockUnused + 0.01;
        const keepsQuality = b.qualityTerms() <= a.qualityTerms() + VARIETY_QUALITY_TOLERANCE;
        if (b.shoppingCost <= cap + 1e-6 && keepsStock && keepsQuality) chosen = varied;
      }
    }
  }

  const final = PlanState.fromMeals(ctx, chosen, input.people);
  repairBudget(final);
  const meals = final.toMeals();

  const costs = computePlanCosts(meals, input, overrides);
  const warnings: string[] = [];
  if (costs.summary.overBudget) {
    const diff = costs.summary.shoppingTotal - input.budget;
    warnings.push(
      `Avec tes critères, le panier le plus économique trouvé dépasse ton budget de ${diff.toFixed(2).replace(".", ",")} €. ` +
        "Pistes : indiquer les produits que tu as déjà, retirer un repas par jour, autoriser plus d'équipements ou de temps.",
    );
  }
  return { ok: true, meals, summary: costs.summary, warnings, seed };
}
