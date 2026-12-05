import { describe, expect, it } from "vitest";
import { challengeStats } from "./challenges";
import { DEFAULT_INPUT } from "./domain/schemas";
import type { GeneratorInput, WeeklyPlan } from "./domain/types";

const plan = (weekStart: string, budget: number, actual: number | null, input: Partial<GeneratorInput> = {}): WeeklyPlan => ({
  id: `${weekStart}-${budget}-${actual}`,
  weekStart,
  createdAt: `${weekStart}T10:00:00Z`,
  input: { ...DEFAULT_INPUT, budget, ...input },
  meals: [],
  seed: 1,
  actualSpent: actual,
  summary: { budget, shoppingTotal: budget, mealsTotal: 0, leftoverValue: 0, mealCount: 0, overBudget: false },
});

const earned = (plans: WeeklyPlan[]) => challengeStats(plans).badges.filter((b) => b.earned).map((b) => b.id);

describe("défis et badges", () => {
  it("rien sans menu", () => {
    const s = challengeStats([]);
    expect(s.earnedCount).toBe(0);
    expect(s.streak).toBe(0);
  });

  it("compte une série de semaines consécutives sous le budget", () => {
    const s = challengeStats([
      plan("2026-11-02", 25, 24),
      plan("2026-11-09", 25, 23),
      plan("2026-11-16", 25, 22),
    ]);
    expect(s.streak).toBe(3);
    expect(earned([plan("2026-11-02", 25, 24), plan("2026-11-09", 25, 23), plan("2026-11-16", 25, 22)])).toContain("serie-3");
  });

  it("une semaine sautée ou au-dessus du budget casse la série", () => {
    expect(challengeStats([plan("2026-11-02", 25, 24), plan("2026-11-16", 25, 22)]).streak).toBe(1);
    const s = challengeStats([plan("2026-11-02", 25, 24), plan("2026-11-09", 25, 26), plan("2026-11-16", 25, 22)]);
    expect(s.streak).toBe(1);
    expect(s.bestStreak).toBe(1);
  });

  it("badges de fonctionnalités et semaine à 20 €", () => {
    const ids = earned([
      plan("2026-11-02", 20, 19.5, { leftovers: true }),
      plan("2026-11-09", 10, null, { days: 4, stock: [{ id: "riz", qty: 500 }] }),
    ]);
    expect(ids).toEqual(expect.arrayContaining(["premier-menu", "premier-ticket", "sous-budget", "semaine-20", "restes", "anti-gaspi", "fin-de-mois"]));
    expect(ids).not.toContain("eco-25");
  });

  it("suit les économies cumulées", () => {
    const s = challengeStats([plan("2026-11-02", 40, 25), plan("2026-11-09", 40, 28)]);
    const eco = s.badges.find((b) => b.id === "eco-25")!;
    expect(eco.earned).toBe(true);
    expect(s.badges.find((b) => b.id === "eco-100")!.progress).toEqual({ value: 27, goal: 100 });
  });
});
