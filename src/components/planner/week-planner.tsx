"use client";

import { AlertTriangle, CalendarDays, ShoppingBasket, Sparkles } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { UpgradeDialog } from "@/components/billing/upgrade-dialog";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/app-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMealReplacement } from "@/lib/actions/use-replace";
import { formatWeekRange, todayIndex } from "@/lib/dates";
import type { PlannedMeal } from "@/lib/domain/types";
import { buildShoppingList, computePlanCosts, shoppingTotals, suggestSavings, EMPTY_SHOPPING_STATE } from "@/lib/engine";
import { FixedLabel } from "@/components/i18n/fixed-label";
import { DAY_NAMES, DAY_SHORT, DAY_SHORT_EN, euro } from "@/lib/format";
import { useAppStore, useCurrentPlan, useHydrated } from "@/lib/store/app-store";
import { cn } from "@/lib/utils";
import { BudgetSummary, SavingsPanel } from "./budget-summary";
import { MealCard } from "./meal-card";
import { ReplaceDialog } from "./replace-dialog";

export function WeekPlanner() {
  const hydrated = useHydrated();
  const plan = useCurrentPlan();
  if (!hydrated) return <PlannerSkeleton />;
  if (!plan) {
    return (
      <div className="container-page py-10">
        <EmptyState
          title="Pas encore de menu cette semaine"
          description="Génère ton premier planning : 7 jours de repas économiques et la liste de courses qui va avec."
          icon={<CalendarDays className="size-6" />}
        />
      </div>
    );
  }
  return <PlannerContent key={plan.id} />;
}

function PlannerSkeleton() {
  return (
    <div className="container-page space-y-4 py-6">
      <Skeleton className="h-9 w-72" />
      <Skeleton className="h-12 w-full rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-44 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

function PlannerContent() {
  const plan = useCurrentPlan()!;
  const overrides = useAppStore((s) => s.priceOverrides);
  const shoppingState = useAppStore((s) => s.shopping[plan.id] ?? EMPTY_SHOPPING_STATE);
  const [selectedDay, setSelectedDay] = useState(() => todayIndex());
  const [replacing, setReplacing] = useState<(PlannedMeal & { index: number }) | null>(null);
  const [limitOpen, setLimitOpen] = useState(false);
  const { fetchOptions, apply, guestLimitReached } = useMealReplacement(plan);

  const costs = useMemo(() => computePlanCosts(plan.meals, plan.input, overrides), [plan.meals, plan.input, overrides]);
  const basketTotal = useMemo(
    () => shoppingTotals(buildShoppingList(plan.meals, plan.input, overrides), shoppingState).total,
    [plan.meals, plan.input, overrides, shoppingState],
  );
  const savings = useMemo(() => suggestSavings(plan.meals, plan.input, overrides), [plan.meals, plan.input, overrides]);

  const days = useMemo(() => {
    const byDay: { meal: PlannedMeal; index: number }[][] = Array.from({ length: 7 }, () => []);
    plan.meals.forEach((meal, index) => byDay[meal.day].push({ meal, index }));
    return byDay;
  }, [plan.meals]);

  const closeReplace = useCallback(() => setReplacing(null), []);
  const openLimit = useCallback(() => setLimitOpen(true), []);

  const applySaving = async (mealIndex: number, recipeId: string) => {
    if (guestLimitReached()) {
      setLimitOpen(true);
      return;
    }
    await apply(mealIndex, recipeId);
    toast.success("Remplacement appliqué, budget recalculé.");
  };

  const over = basketTotal > plan.input.budget + 0.005;

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title="Mon planning de la semaine"
        description={
          <span>
            {plan.weekStart && `Semaine du ${formatWeekRange(plan.weekStart)} · `}
            {plan.meals.length} repas · {plan.input.people} {plan.input.people > 1 ? "personnes" : "personne"}
          </span>
        }
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/generateur">
                <Sparkles />
                Nouveau menu
              </Link>
            </Button>
            <Button asChild>
              <Link href="/courses">
                <ShoppingBasket />
                Liste de courses
              </Link>
            </Button>
          </>
        }
      />

      {over && (
        <Alert className="mb-6 rounded-2xl border-warning/30 bg-warning-soft text-warning">
          <AlertTriangle />
          <AlertTitle>Budget dépassé de {euro(basketTotal - plan.input.budget)}</AlertTitle>
          <AlertDescription className="text-warning/90">
            Applique les économies proposées, remplace un repas par une option « moins chère » ou indique dans ton profil les produits que tu as déjà.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          {/* Sélecteur de jour (mobile) */}
          <div className="-mx-4 mb-4 overflow-x-auto px-4 md:hidden" role="tablist" aria-label="Jours de la semaine">
            <div className="flex w-max gap-2">
              {DAY_SHORT.map((d, i) => (
                <button
                  key={d}
                  role="tab"
                  aria-selected={selectedDay === i}
                  onClick={() => setSelectedDay(i)}
                  className={cn(
                    "flex min-w-14 flex-col items-center rounded-xl border px-3 py-2 text-xs transition",
                    selectedDay === i ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card",
                  )}
                >
                  <span className="font-semibold">
                    <FixedLabel fr={d} en={DAY_SHORT_EN[i]} />
                  </span>
                  <span className={cn("tabular", selectedDay === i ? "text-primary-foreground/75" : "text-muted-foreground")}>
                    {euro(costs.perDay[i])}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            {days.map((entries, day) => (
              <section
                key={day}
                aria-labelledby={`day-${day}`}
                className={cn("animate-fade-up", day !== selectedDay && "hidden md:block")}
              >
                <div className="mb-3 flex items-baseline justify-between">
                  <h2 id={`day-${day}`} className="text-lg font-semibold">
                    {DAY_NAMES[day]}
                    {day === todayIndex() && (
                      <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 align-middle text-xs font-medium text-secondary-foreground">
                        Aujourd&apos;hui
                      </span>
                    )}
                  </h2>
                  <span className="tabular text-sm text-muted-foreground">{euro(costs.perDay[day])} consommés</span>
                </div>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-3">
                  {entries.map(({ meal, index }) => (
                    <MealCard
                      key={`${index}-${meal.recipeId}`}
                      meal={meal}
                      cost={costs.perMeal[index]}
                      onReplace={() => {
                        if (guestLimitReached()) setLimitOpen(true);
                        else setReplacing({ ...meal, index });
                      }}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>

        <aside className="order-first grid gap-4 self-start sm:grid-cols-2 xl:sticky xl:top-6 xl:order-none xl:grid-cols-1">
          <BudgetSummary summary={costs.summary} basketTotal={basketTotal} />
          <SavingsPanel
            meals={plan.meals}
            suggestions={savings.suggestions}
            total={savings.total}
            onApply={(s) => void applySaving(s.mealIndex, s.toRecipeId)}
          />
        </aside>
      </div>

      <ReplaceDialog meal={replacing} onClose={closeReplace} fetchOptions={fetchOptions} onApply={apply} onLimit={openLimit} />
      <UpgradeDialog open={limitOpen} onOpenChange={setLimitOpen} reason="replacement" />
    </div>
  );
}
