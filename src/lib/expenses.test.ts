import { describe, expect, it } from "vitest";
import { expenseSharingSchema } from "./domain/schemas";
import { balances, type ExpenseSharing, settle, totalSpent } from "./expenses";

const group = (expenses: ExpenseSharing["expenses"]): ExpenseSharing => ({
  members: [
    { id: "lea", name: "Léa" },
    { id: "tom", name: "Tom" },
    { id: "sam", name: "Sam" },
  ],
  expenses,
});
const e = (id: string, amount: number, paidBy: string, split = ["lea", "tom", "sam"]) => ({ id, label: id, amount, paidBy, split, date: "2026-12-07" });

describe("partage des frais", () => {
  it("les soldes sont justes au centime et leur somme est nulle", () => {
    const s = group([e("a", 10, "lea")]);
    const b = balances(s);
    expect([...b.values()].reduce((x, y) => x + y, 0)).toBe(0);
    expect(b.get("lea")).toBe(666); // 10 € payés − 3,34 € (le centime restant)
    expect(totalSpent(s)).toBe(1000);
  });

  it("propose le minimum de remboursements", () => {
    const s = group([e("a", 60, "lea"), e("b", 30, "tom")]);
    // Chacun doit 30 € : Léa +30, Tom 0, Sam −30.
    expect(settle(s)).toEqual([{ from: "sam", to: "lea", cents: 3000 }]);
  });

  it("un remboursement solde les comptes", () => {
    const s = group([e("a", 60, "lea"), e("r", 20, "tom", ["lea"]), e("r2", 20, "sam", ["lea"])]);
    expect(settle(s)).toEqual([]);
  });

  it("le schéma refuse une dépense d'un membre inconnu", () => {
    expect(expenseSharingSchema.safeParse(group([e("a", 10, "lea")])).success).toBe(true);
    expect(expenseSharingSchema.safeParse(group([e("a", 10, "zoe")])).success).toBe(false);
  });
});
