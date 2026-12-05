import type { WeeklyPlan } from "./domain/types";
import { spendingHistory, type SpendingWeek } from "./spending";

/**
 * Défis et badges, calculés à partir des menus et des montants saisis
 * (aucune donnée supplémentaire n'est enregistrée).
 */

export type BadgeId =
  | "premier-menu"
  | "premier-ticket"
  | "sous-budget"
  | "serie-3"
  | "serie-6"
  | "semaine-20"
  | "eco-25"
  | "eco-100"
  | "restes"
  | "anti-gaspi"
  | "fin-de-mois";

export type Badge = {
  id: BadgeId;
  earned: boolean;
  /** Avancement vers le badge : valeur actuelle et objectif. */
  progress: { value: number; goal: number };
};

export type ChallengeStats = {
  badges: Badge[];
  earnedCount: number;
  /** Semaines consécutives sous le budget, jusqu'à la dernière semaine saisie. */
  streak: number;
  bestStreak: number;
  savedVsBudget: number;
};

const DAY_MS = 24 * 3600 * 1000;

function weeksApart(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / (7 * DAY_MS));
}

/** Séries de semaines consécutives (sans trou) payées sous le budget. */
function streaks(weeks: SpendingWeek[]): { current: number; best: number } {
  const tracked = weeks.filter((w) => w.actual !== null);
  let run = 0;
  let best = 0;
  let prev: SpendingWeek | null = null;
  for (const w of tracked) {
    const under = (w.actual ?? Infinity) <= w.budget + 0.005;
    const consecutive = prev !== null && weeksApart(prev.weekStart, w.weekStart) === 1;
    run = under ? (consecutive && run > 0 ? run + 1 : 1) : 0;
    best = Math.max(best, run);
    prev = w;
  }
  return { current: run, best };
}

export function challengeStats(plans: WeeklyPlan[]): ChallengeStats {
  const history = spendingHistory(plans, 104);
  const tracked = history.weeks.filter((w) => w.actual !== null);
  const { current, best } = streaks(history.weeks);
  const fullWeeks = new Set(plans.filter((p) => (p.input.days ?? 7) >= 7).map((p) => p.id));
  const saved = Math.max(0, history.savedVsBudget);
  const underCount = tracked.filter((w) => (w.actual ?? Infinity) <= w.budget + 0.005).length;
  const cheapWeek = tracked.some((w) => fullWeeks.has(w.planId) && (w.actual ?? Infinity) <= 20);

  const badge = (id: BadgeId, value: number, goal: number): Badge => ({
    id,
    earned: value >= goal,
    progress: { value: Math.min(value, goal), goal },
  });

  const badges: Badge[] = [
    badge("premier-menu", plans.length, 1),
    badge("premier-ticket", tracked.length, 1),
    badge("sous-budget", underCount, 1),
    badge("serie-3", best, 3),
    badge("serie-6", best, 6),
    badge("semaine-20", cheapWeek ? 1 : 0, 1),
    badge("eco-25", Math.floor(saved), 25),
    badge("eco-100", Math.floor(saved), 100),
    badge("restes", plans.some((p) => p.input.leftovers) ? 1 : 0, 1),
    badge("anti-gaspi", plans.some((p) => (p.input.stock?.length ?? 0) > 0) ? 1 : 0, 1),
    badge("fin-de-mois", plans.some((p) => (p.input.days ?? 7) < 7) ? 1 : 0, 1),
  ];
  return {
    badges,
    earnedCount: badges.filter((b) => b.earned).length,
    streak: current,
    bestStreak: best,
    savedVsBudget: history.savedVsBudget,
  };
}
