/**
 * Partage des frais (coloc, couple, famille) : qui a payé quoi, qui doit combien à qui.
 * Tout est calculé en centimes pour éviter les erreurs d'arrondi.
 */

export type ExpenseMember = { id: string; name: string };

export type Expense = {
  id: string;
  label: string;
  /** Montant en euros. */
  amount: number;
  /** Membre qui a payé. */
  paidBy: string;
  /** Membres concernés (partage à parts égales). */
  split: string[];
  /** Date ISO (AAAA-MM-JJ). */
  date: string;
  /** Menu de la semaine auquel la dépense est rattachée (courses du menu). */
  planId?: string;
};

export type ExpenseSharing = { members: ExpenseMember[]; expenses: Expense[] };

export const EMPTY_EXPENSE_SHARING: ExpenseSharing = { members: [], expenses: [] };

export const MAX_EXPENSE_MEMBERS = 12;
export const MAX_EXPENSES = 500;

export function newExpenseId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => (b % 36).toString(36)).join("");
}

const cents = (euros: number) => Math.round(euros * 100);

/**
 * Solde de chaque membre en centimes : positif = on lui doit, négatif = il doit.
 * Le reste d'une division (ex. 10 € / 3) est réparti centime par centime sur les
 * premiers membres concernés, pour que la somme des soldes soit toujours nulle.
 */
export function balances(state: ExpenseSharing): Map<string, number> {
  const out = new Map(state.members.map((m) => [m.id, 0]));
  for (const e of state.expenses) {
    const split = e.split.filter((id) => out.has(id));
    if (!out.has(e.paidBy) || split.length === 0) continue;
    const total = cents(e.amount);
    const share = Math.floor(total / split.length);
    let rest = total - share * split.length;
    out.set(e.paidBy, out.get(e.paidBy)! + total);
    for (const id of split) {
      const part = share + (rest > 0 ? 1 : 0);
      if (rest > 0) rest--;
      out.set(id, out.get(id)! - part);
    }
  }
  return out;
}

export type Transfer = { from: string; to: string; cents: number };

/** Remboursements à faire pour solder les comptes, avec le moins de virements possible (glouton). */
export function settle(state: ExpenseSharing): Transfer[] {
  const bal = balances(state);
  const debtors = [...bal].filter(([, v]) => v < 0).map(([id, v]) => ({ id, v: -v }));
  const creditors = [...bal].filter(([, v]) => v > 0).map(([id, v]) => ({ id, v }));
  debtors.sort((a, b) => b.v - a.v);
  creditors.sort((a, b) => b.v - a.v);
  const transfers: Transfer[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].v, creditors[j].v);
    if (amount > 0) transfers.push({ from: debtors[i].id, to: creditors[j].id, cents: amount });
    debtors[i].v -= amount;
    creditors[j].v -= amount;
    if (debtors[i].v === 0) i++;
    if (creditors[j].v === 0) j++;
  }
  return transfers;
}

/** Total dépensé par le groupe, en centimes. */
export function totalSpent(state: ExpenseSharing): number {
  return state.expenses.reduce((s, e) => s + cents(e.amount), 0);
}
