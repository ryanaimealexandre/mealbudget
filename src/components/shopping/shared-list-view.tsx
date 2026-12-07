"use client";

import { Gift, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { CATEGORY_ORDER } from "@/lib/catalog";
import type { GeneratorInput, PlannedMeal, PriceOverrides } from "@/lib/domain/types";
import { buildShoppingList, shoppingTotals, type ShoppingUserState } from "@/lib/engine";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { mergeShopping, sameShopping } from "@/lib/sync/shopping-merge";
import { cn } from "@/lib/utils";

const POLL_MS = 4000;

/** Liste de courses ouverte depuis un lien partagé : on peut seulement cocher / décocher. */
export function SharedListView({
  token,
  meals,
  input,
  overrides,
  initialState,
  referralCode,
}: {
  token: string;
  meals: PlannedMeal[];
  input: GeneratorInput;
  overrides: PriceOverrides;
  initialState: ShoppingUserState;
  referralCode: string | null;
}) {
  const t = useT();
  const f = useFmt();
  const [state, setState] = useState(initialState);
  const [gone, setGone] = useState(false);
  const pending = useRef(new Set<string>());

  const list = useMemo(() => buildShoppingList(meals, input, overrides), [meals, input, overrides]);
  const totals = shoppingTotals(list, state);
  const active = list.items.filter((i) => !state.removed[i.ingredientId]);
  const groups = CATEGORY_ORDER.map((c) => ({ category: c, items: active.filter((i) => i.category === c) })).filter((g) => g.items.length > 0);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/shared-lists/${token}`, { cache: "no-store" });
      if (res.status === 404) {
        setGone(true);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as { state: ShoppingUserState };
      setState((local) => {
        const merged = mergeShopping(local, data.state, pending.current);
        return sameShopping(merged, local) ? local : merged;
      });
    } catch {
      // hors ligne : on réessaie au prochain tour
    }
  }, [token]);

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const id = setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [refresh]);

  const toggle = async (ingredientId: string) => {
    const next = !state.checked[ingredientId];
    pending.current.add(ingredientId);
    setState((s) => ({ ...s, checked: { ...s.checked, [ingredientId]: next } }));
    try {
      const res = await fetch(`/api/shared-lists/${token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [ingredientId]: { checked: next } }),
      });
      if (res.status === 404) setGone(true);
      else if (!res.ok) throw new Error();
    } catch {
      setState((s) => ({ ...s, checked: { ...s.checked, [ingredientId]: !next } }));
      toast.error(t("Modification non enregistrée. Vérifie ta connexion."));
    } finally {
      pending.current.delete(ingredientId);
    }
  };

  if (gone) {
    return (
      <div className="rounded-2xl bg-card p-8 text-center ring-[1.5px] ring-ink">
        <h1 className="mb-2 text-xl font-semibold">{t("Ce lien de partage n'est plus actif.")}</h1>
        <p className="text-sm text-muted-foreground">{t("Demande un nouveau lien à la personne qui t'a envoyé la liste.")}</p>
      </div>
    );
  }

  const signupHref = referralCode ? `/inscription?ref=${referralCode}` : "/inscription";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{t("Liste de courses partagée")}</h1>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <RefreshCw className="size-3.5" aria-hidden="true" />
          {t("Coche ce que tu mets dans le panier : la liste se met à jour chez tout le monde.")}
        </p>
      </header>

      <section className="rounded-2xl bg-brand-700 p-5 text-primary-foreground">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-primary-foreground/75">{t("{checked}/{count} achetés", { checked: totals.checkedCount, count: totals.count })}</span>
          <span className="tabular text-lg font-semibold">≈ {f.euro(totals.total)}</span>
        </div>
        <Progress
          value={totals.progress * 100}
          className="mt-3 h-2 bg-white/15 [&>[data-slot=progress-indicator]]:bg-brand-300"
          aria-label={t("Progression des courses")}
        />
      </section>

      {groups.map((g) => (
        <section key={g.category} aria-labelledby={`cat-${g.category}`}>
          <h2 id={`cat-${g.category}`} className="mb-2 text-sm font-semibold text-muted-foreground">
            {f.category(g.category)}
          </h2>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card ring-[1.5px] ring-ink">
            {g.items.map((item) => {
              const checked = Boolean(state.checked[item.ingredientId]);
              const packs = state.packs[item.ingredientId] ?? item.packs;
              const id = `shared-${item.ingredientId}`;
              return (
                <li key={item.ingredientId} className={cn("flex items-center gap-3 p-3", checked && "bg-muted/50")}>
                  <Checkbox id={id} checked={checked} onCheckedChange={() => void toggle(item.ingredientId)} className="size-5 rounded-md" />
                  <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
                    <span className={cn("block font-medium", checked && "text-muted-foreground line-through")}>
                      {f.ingredientName(item.ingredientId)}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {packs} × {f.packLabel(item.ingredientId)}
                    </span>
                  </label>
                  <span className="tabular text-sm text-muted-foreground">{f.euro(packs * item.packPrice)}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <aside className="rounded-2xl bg-brand-50 p-5 ring-1 ring-brand-100">
        <p className="flex items-center gap-2 font-semibold">
          <Gift className="size-4 text-brand-500" aria-hidden="true" />
          {t("Toi aussi, mange bien avec un petit budget")}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {referralCode
            ? t("MealBudget prépare ton menu de la semaine et ta liste de courses. Avec ce lien, ton premier mois Premium est offert.")
            : t("MealBudget prépare ton menu de la semaine et ta liste de courses dans ton budget.")}
        </p>
        <Link
          href={signupHref}
          className="mt-3 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          {t("Essayer gratuitement")}
        </Link>
      </aside>
    </div>
  );
}
