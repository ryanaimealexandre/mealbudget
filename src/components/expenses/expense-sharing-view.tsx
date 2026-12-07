"use client";

import { ArrowRight, Check, Plus, ShoppingBasket, Trash2, UserPlus, Users, X } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccount } from "@/lib/account/account-provider";
import { formatWeekRange, toISODate } from "@/lib/dates";
import {
  balances,
  type Expense,
  type ExpenseSharing,
  MAX_EXPENSE_MEMBERS,
  MAX_EXPENSES,
  newExpenseId,
  settle,
  totalSpent,
} from "@/lib/expenses";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useLocale, useT } from "@/lib/i18n/use-locale";
import { useAppStore, useHydrated } from "@/lib/store/app-store";
import { pushExpenseSharingDebounced } from "@/lib/sync/cloud";
import { cn } from "@/lib/utils";

/** Page « Partage des frais » : qui a payé quoi, qui doit combien à qui (coloc, couple, famille). */
export function ExpenseSharingView() {
  const hydrated = useHydrated();
  if (!hydrated) {
    return (
      <div className="container-page space-y-4 py-6">
        <Skeleton className="h-9 w-60" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }
  return <ExpenseSharingContent />;
}

function ExpenseSharingContent() {
  const t = useT();
  const f = useFmt();
  const { user } = useAccount();
  const state = useAppStore((s) => s.expenseSharing);
  const setState = useAppStore((s) => s.setExpenseSharing);

  const update = (next: ExpenseSharing) => {
    setState(next);
    if (user) pushExpenseSharingDebounced();
  };

  const nameOf = (id: string) => state.members.find((m) => m.id === id)?.name ?? "?";
  const bal = useMemo(() => balances(state), [state]);
  const transfers = useMemo(() => settle(state), [state]);
  const euros = (cents: number) => f.euro(cents / 100);

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title="Partage des frais"
        description="En coloc, en couple ou en famille : note qui a payé les courses, on calcule qui doit combien à qui."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="space-y-6">
          <Members state={state} onChange={update} balanceOf={(id) => bal.get(id) ?? 0} />
          {state.members.length >= 2 && (
            <section className="rounded-2xl bg-ink p-5 text-paper" aria-labelledby="settle">
              <h2 id="settle" className="mb-3 text-lg font-bold">{t("Pour être quittes")}</h2>
              {transfers.length === 0 ? (
                <p className="flex items-center gap-2 text-sm text-paper/80">
                  <Check className="size-4 text-mustard" aria-hidden="true" />
                  {t("Tout le monde est à jour.")}
                </p>
              ) : (
                <ul className="space-y-2">
                  {transfers.map((tr) => (
                    <li key={`${tr.from}-${tr.to}`} className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-semibold">{nameOf(tr.from)}</span>
                      <ArrowRight className="size-4 text-mustard" aria-hidden="true" />
                      <span className="font-semibold">{nameOf(tr.to)}</span>
                      <span className="tabular ml-auto font-bold text-mustard">{euros(tr.cents)}</span>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          update({
                            ...state,
                            expenses: [
                              {
                                id: newExpenseId(),
                                label: t("Remboursement"),
                                amount: tr.cents / 100,
                                paidBy: tr.from,
                                split: [tr.to],
                                date: toISODate(new Date()),
                              },
                              ...state.expenses,
                            ].slice(0, MAX_EXPENSES),
                          })
                        }
                      >
                        {t("Marquer remboursé")}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-xs text-paper/70">
                {t("Total dépensé par le groupe : {total}", { total: euros(totalSpent(state)) })}
              </p>
            </section>
          )}
        </div>

        <div className="space-y-6">
          {state.members.length < 2 ? (
            <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              {t("Ajoute au moins deux personnes pour commencer à partager les dépenses.")}
            </p>
          ) : (
            <>
              <AddExpense state={state} onAdd={(e) => update({ ...state, expenses: [e, ...state.expenses].slice(0, MAX_EXPENSES) })} />
              <section aria-labelledby="history">
                <h2 id="history" className="mb-3 text-lg font-semibold">{t("Dépenses")}</h2>
                {state.expenses.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t("Aucune dépense pour l'instant.")}</p>
                ) : (
                  <ul className="divide-y rounded-2xl bg-card ring-[1.5px] ring-ink">
                    {state.expenses.map((e) => (
                      <li key={e.id} className="flex items-center gap-3 px-4 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{e.label}</p>
                          <p className="text-xs text-muted-foreground">
                            {t("{payer} a payé · pour {people}", {
                              payer: nameOf(e.paidBy),
                              people: e.split.length === state.members.length ? t("tout le monde") : e.split.map(nameOf).join(", "),
                            })}{" "}
                            · {new Date(`${e.date}T12:00:00`).toLocaleDateString(f.locale === "en" ? "en-GB" : "fr-FR")}
                          </p>
                        </div>
                        <span className="tabular font-bold">{f.euro(e.amount)}</span>
                        <button
                          type="button"
                          onClick={() => update({ ...state, expenses: state.expenses.filter((x) => x.id !== e.id) })}
                          className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
                          aria-label={t("Supprimer « {label} »", { label: e.label })}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Members({
  state,
  onChange,
  balanceOf,
}: {
  state: ExpenseSharing;
  onChange: (next: ExpenseSharing) => void;
  balanceOf: (id: string) => number;
}) {
  const t = useT();
  const f = useFmt();
  const [name, setName] = useState("");
  const used = (id: string) => state.expenses.some((e) => e.paidBy === id || e.split.includes(id));

  const add = () => {
    const n = name.trim().slice(0, 30);
    if (!n || state.members.length >= MAX_EXPENSE_MEMBERS) return;
    onChange({ ...state, members: [...state.members, { id: newExpenseId(), name: n }] });
    setName("");
  };

  return (
    <section className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink" aria-labelledby="members">
      <h2 id="members" className="mb-3 flex items-center gap-2 font-semibold">
        <Users className="size-4 text-brand-500" aria-hidden="true" />
        {t("Le groupe")}
      </h2>
      {state.members.length > 0 && (
        <ul className="mb-3 space-y-1.5">
          {state.members.map((m) => {
            const b = balanceOf(m.id);
            return (
              <li key={m.id} className="flex items-center gap-2 text-sm">
                <span className="min-w-0 flex-1 truncate font-medium">{m.name}</span>
                <span className={cn("tabular text-xs font-semibold", b > 0 ? "text-success" : b < 0 ? "text-destructive" : "text-muted-foreground")}>
                  {b > 0 ? t("on lui doit {amount}", { amount: f.euro(b / 100) }) : b < 0 ? t("doit {amount}", { amount: f.euro(-b / 100) }) : t("à jour")}
                </span>
                {!used(m.id) && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...state, members: state.members.filter((x) => x.id !== m.id) })}
                    className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
                    aria-label={t("Retirer {name}", { name: m.name })}
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <label htmlFor="member-name" className="sr-only">{t("Prénom")}</label>
        <Input id="member-name" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder={t("Prénom (ex. Léa)")} />
        <Button type="submit" variant="outline" disabled={!name.trim() || state.members.length >= MAX_EXPENSE_MEMBERS}>
          <UserPlus aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">{t("Ajouter")}</span>
        </Button>
      </form>
      <p className="mt-2 text-xs text-muted-foreground">{t("Juste des prénoms : rien n'est envoyé aux autres membres.")}</p>
    </section>
  );
}

function AddExpense({ state, onAdd }: { state: ExpenseSharing; onAdd: (e: Expense) => void }) {
  const t = useT();
  const f = useFmt();
  const locale = useLocale();
  const plans = useAppStore((s) => s.plans);
  const currentPlanId = useAppStore((s) => s.currentPlanId);
  const plan = plans.find((p) => p.id === currentPlanId) ?? plans[0];
  const allIds = state.members.map((m) => m.id);
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(allIds[0]);
  // Personnes exclues de la dépense (un membre ajouté ensuite est inclus par défaut).
  const [excluded, setExcluded] = useState<string[]>([]);
  const [planId, setPlanId] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  // Un membre ajouté ou retiré entre-temps : on garde des valeurs valides.
  const payer = allIds.includes(paidBy) ? paidBy : allIds[0];
  const among = allIds.filter((id) => !excluded.includes(id));

  const fillFromPlan = () => {
    if (!plan) return;
    const spent = plan.actualSpent ?? plan.summary.shoppingTotal;
    setLabel(plan.weekStart ? t("Courses de la semaine du {range}", { range: formatWeekRange(plan.weekStart, locale) }) : t("Courses du menu"));
    setAmount(spent.toFixed(2));
    setPlanId(plan.id);
  };

  const submit = () => {
    const value = Math.round(Number(amount.replace(",", ".")) * 100) / 100;
    if (!label.trim()) return setError(t("Indique ce qui a été payé."));
    if (!(value > 0 && value <= 10000)) return setError(t("Indique un montant valide."));
    if (among.length === 0) return setError(t("Choisis au moins une personne concernée."));
    setError(null);
    onAdd({ id: newExpenseId(), label: label.trim().slice(0, 80), amount: value, paidBy: payer, split: among, date: toISODate(new Date()), planId });
    setLabel("");
    setAmount("");
    setPlanId(undefined);
    setExcluded([]);
  };

  return (
    <section className="space-y-4 rounded-2xl bg-card p-5 ring-[1.5px] ring-ink" aria-labelledby="add-expense">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="add-expense" className="text-lg font-semibold">{t("Nouvelle dépense")}</h2>
        {plan && (
          <Button size="sm" variant="outline" onClick={fillFromPlan}>
            <ShoppingBasket aria-hidden="true" />
            {t("Courses du menu ({amount})", { amount: f.euro(plan.actualSpent ?? plan.summary.shoppingTotal) })}
          </Button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_140px]">
        <div className="space-y-1.5">
          <label htmlFor="exp-label" className="text-sm font-medium">{t("Quoi ?")}</label>
          <Input id="exp-label" value={label} maxLength={80} onChange={(e) => setLabel(e.target.value)} placeholder={t("Ex. Courses Lidl")} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="exp-amount" className="text-sm font-medium">{t("Montant (€)")}</label>
          <Input id="exp-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0,00" />
        </div>
      </div>
      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium">{t("Payé par")}</legend>
        <div className="flex flex-wrap gap-2">
          {state.members.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={payer === m.id}
              onClick={() => setPaidBy(m.id)}
              className={cn("rounded-full border-[1.5px] border-ink px-3 py-1 text-sm", payer === m.id ? "bg-ink text-background" : "bg-card hover:bg-secondary")}
            >
              {m.name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium">{t("Pour qui ? (parts égales)")}</legend>
        <div className="flex flex-wrap gap-3">
          {state.members.map((m) => (
            <label key={m.id} className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                checked={among.includes(m.id)}
                onChange={(e) => setExcluded((cur) => (e.target.checked ? cur.filter((x) => x !== m.id) : [...cur, m.id]))}
              />
              {m.name}
            </label>
          ))}
        </div>
      </fieldset>
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
      <Button onClick={submit}>
        <Plus aria-hidden="true" />
        {t("Ajouter la dépense")}
      </Button>
    </section>
  );
}
