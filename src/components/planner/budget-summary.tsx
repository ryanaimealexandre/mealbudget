"use client";

import { AlertTriangle, CheckCircle2, Info, PiggyBank } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getRecipe } from "@/lib/catalog";
import type { PlannedMeal, PlanSummary } from "@/lib/domain/types";
import type { SavingSuggestion } from "@/lib/engine";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { PRICE_DISCLAIMER } from "@/lib/site";
import { cn } from "@/lib/utils";

export function BudgetSummary({ summary, basketTotal }: { summary: PlanSummary; basketTotal: number }) {
  const ratio = summary.budget > 0 ? basketTotal / summary.budget : 0;
  const over = basketTotal > summary.budget + 0.005;
  const diff = Math.abs(summary.budget - basketTotal);
  const t = useT();
  const f = useFmt();

  return (
    <section aria-labelledby="budget-title" className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="budget-title" className="text-sm font-medium text-muted-foreground">
            {t("Panier estimé")}
          </h2>
          <p className="tabular mt-1 font-heading text-3xl font-black">
            {f.euro(basketTotal)}
            <span className="ml-2 text-base font-normal text-muted-foreground">/ {f.euro(summary.budget)}</span>
          </p>
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" className="rounded-full p-1 text-muted-foreground hover:bg-muted" aria-label={t("À propos des prix")}>
              <Info className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">{t(PRICE_DISCLAIMER)}</TooltipContent>
        </Tooltip>
      </div>
      <Progress
        value={Math.min(100, ratio * 100)}
        className={cn("mt-4 h-2.5", over ? "[&>[data-slot=progress-indicator]]:bg-destructive" : "[&>[data-slot=progress-indicator]]:bg-brand-500")}
        aria-label={t("Part du budget utilisée")}
      />
      <p className={cn("mt-3 flex items-center gap-1.5 text-sm font-medium", over ? "text-destructive" : "text-success")}>
        {over ? <AlertTriangle className="size-4" /> : <CheckCircle2 className="size-4" />}
        <span>
          {over
            ? t("Budget dépassé de {amount}", { amount: f.euro(diff) })
            : t("Il te reste {amount} sur ton budget", { amount: f.euro(diff) })}
        </span>
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-muted/70 p-3">
          <dt className="text-xs text-muted-foreground">{t("Consommé dans les repas")}</dt>
          <dd className="tabular font-semibold">{f.euro(summary.mealsTotal)}</dd>
        </div>
        <div className="rounded-xl bg-muted/70 p-3">
          <dt className="text-xs text-muted-foreground">{t("Restes en stock")}</dt>
          <dd className="tabular font-semibold">{f.euro(summary.leftoverValue)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">
        {t("Le panier compte des conditionnements entiers (un paquet de pâtes, une boîte de tomates…) : les restes servent la semaine suivante.")}
      </p>
    </section>
  );
}

export function SavingsPanel({
  meals,
  suggestions,
  total,
  onApply,
}: {
  meals: PlannedMeal[];
  suggestions: SavingSuggestion[];
  total: number;
  onApply: (s: SavingSuggestion) => void;
}) {
  const t = useT();
  const f = useFmt();
  return (
    <section aria-labelledby="savings-title" className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
      <h2 id="savings-title" className="flex items-center gap-2 text-sm font-medium">
        <PiggyBank className="size-4 text-brand-500" />
        {t("Économies potentielles")}
      </h2>
      {suggestions.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{t("Ton menu est déjà optimisé : aucun remplacement ne baisse le panier.")}</p>
      ) : (
        <>
          <p className="tabular mt-1 font-heading text-2xl font-black text-success">−{f.euro(total)}</p>
          <ul className="mt-3 space-y-2">
            {suggestions.map((s) => {
              const meal = meals[s.mealIndex];
              return (
                <li key={`${s.mealIndex}-${s.toRecipeId}`} className="rounded-xl bg-muted/60 p-3 text-sm">
                  <p className="text-xs text-muted-foreground">
                    {f.dayName(meal.day)} · {f.slot(meal.slot)}
                  </p>
                  <p className="mt-0.5">
                    <span className="line-through decoration-muted-foreground/60">{f.recipeName(getRecipe(s.fromRecipeId))}</span> →{" "}
                    <span className="font-medium">{f.recipeName(getRecipe(s.toRecipeId))}</span>
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="tabular text-xs font-semibold text-success">−{f.euro(s.saving)}</span>
                    <Button size="xs" variant="outline" onClick={() => onApply(s)}>
                      {t("Appliquer")}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
