import { describe, expect, it } from "vitest";
import { parseAmount } from "@/components/spending/spent-input";
import { DEFAULT_INPUT } from "./domain/schemas";
import type { WeeklyPlan } from "./domain/types";
import { spendingHistory } from "./spending";

const plan = (id: string, weekStart: string, createdAt: string, budget: number, estimated: number, actual?: number | null): WeeklyPlan => ({
  id,
  weekStart,
  createdAt,
  input: { ...DEFAULT_INPUT, budget },
  meals: [],
  seed: 1,
  actualSpent: actual,
  summary: { budget, shoppingTotal: estimated, mealsTotal: 0, leftoverValue: 0, mealCount: 0, overBudget: false },
});

describe("historique des dépenses", () => {
  it("garde un menu par semaine, du plus ancien au plus récent", () => {
    const stats = spendingHistory([
      plan("a", "2026-11-16", "2026-11-15T10:00:00Z", 25, 24, 22.5),
      plan("b", "2026-11-23", "2026-11-22T10:00:00Z", 25, 23, null),
      plan("c", "2026-11-23", "2026-11-23T10:00:00Z", 25, 21),
      plan("d", "2026-11-30", "2026-11-29T10:00:00Z", 30, 28, 31),
    ]);
    expect(stats.weeks.map((w) => w.planId)).toEqual(["a", "c", "d"]);
    expect(stats.tracked).toBe(2);
    expect(stats.totalSpent).toBe(53.5);
    expect(stats.savedVsBudget).toBe(1.5);
    expect(stats.averageSpent).toBe(26.75);
  });

  it("préfère le menu de la semaine qui a un montant saisi", () => {
    const stats = spendingHistory([
      plan("old", "2026-11-23", "2026-11-22T10:00:00Z", 25, 23, 20),
      plan("new", "2026-11-23", "2026-11-23T10:00:00Z", 25, 21),
    ]);
    expect(stats.weeks).toHaveLength(1);
    expect(stats.weeks[0]).toMatchObject({ planId: "old", actual: 20 });
  });
});

describe("saisie d'un montant", () => {
  it("accepte virgule, point et symbole €", () => {
    expect(parseAmount("23,40")).toBe(23.4);
    expect(parseAmount("23.4 €")).toBe(23.4);
    expect(parseAmount("18")).toBe(18);
  });
  it("refuse le reste", () => {
    expect(parseAmount("")).toBeNull();
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("-3")).toBeNull();
    expect(parseAmount("12,345")).toBeNull();
  });
});
