import type { WeeklyPlan } from "./domain/types";

/**
 * Historique des dépenses : une ligne par semaine (le menu le plus récent de
 * chaque semaine), avec le budget, l'estimation et le montant réellement payé.
 */

export type SpendingWeek = {
  planId: string;
  weekStart: string;
  budget: number;
  estimated: number;
  actual: number | null;
};

export type SpendingStats = {
  weeks: SpendingWeek[];
  /** Semaines avec un montant saisi. */
  tracked: number;
  totalSpent: number;
  /** Somme (budget − payé) sur les semaines saisies : positif = économisé. */
  savedVsBudget: number;
  averageSpent: number;
};

export function spendingHistory(plans: WeeklyPlan[], maxWeeks = 12): SpendingStats {
  const byWeek = new Map<string, WeeklyPlan>();
  for (const p of [...plans].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    const key = p.weekStart || p.createdAt.slice(0, 10);
    const kept = byWeek.get(key);
    // Pour une même semaine : le menu avec un montant saisi, puis un menu de 7 jours
    // (plutôt qu'un menu « fin de mois »), sinon le plus récent.
    if (!kept || priority(p) > priority(kept)) byWeek.set(key, p);
  }
  const weeks = [...byWeek.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, maxWeeks)
    .map(([weekStart, p]) => ({
      planId: p.id,
      weekStart,
      budget: p.input.budget,
      estimated: p.summary.shoppingTotal,
      actual: p.actualSpent ?? null,
    }))
    .reverse();
  const tracked = weeks.filter((w) => w.actual !== null);
  const totalSpent = round2(tracked.reduce((s, w) => s + (w.actual ?? 0), 0));
  return {
    weeks,
    tracked: tracked.length,
    totalSpent,
    savedVsBudget: round2(tracked.reduce((s, w) => s + w.budget - (w.actual ?? 0), 0)),
    averageSpent: tracked.length ? round2(totalSpent / tracked.length) : 0,
  };
}

function priority(p: WeeklyPlan): number {
  return (p.actualSpent != null ? 2 : 0) + ((p.input.days ?? 7) >= 7 ? 1 : 0);
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}
