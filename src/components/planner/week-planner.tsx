"use client";

import { AlertTriangle, CalendarDays, CookingPot, ShoppingBasket, Sparkles } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { UpgradeDialog } from "@/components/billing/upgrade-dialog";
import { EmptyState } from "@/components/empty-state";
import { ShareMenuButton } from "@/components/share/share-menu-button";
import { PageHeader } from "@/components/layout/app-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMealReplacement } from "@/lib/actions/use-replace";
import { formatWeekRange, todayIndex } from "@/lib/dates";
import type { PlannedMeal } from "@/lib/domain/types";
import {
  buildShoppingList,
  computePlanCosts,
  EMPTY_SHOPPING_STATE,
  leftoverSourceIndex,
  leftoverTargetIndex,
  planDays,
  shoppingTotals,
  suggestSavings,
} from "@/lib/engine";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useLocale, useT } from "@/lib/i18n/use-locale";
import { useAppStore, useCurrentPlan, useHydrated } from "@/lib/store/app-store";
import { cn } from "@/lib/utils";
import { BudgetSummary, SavingsPanel } from "./budget-summary";
import { MealCard } from "./meal-card";
import { ReplaceDialog } from "./replace-dialog";

export function WeekPlanner() {
  const hydrated = useHydrated();
  const plan = useCurrentPlan();
  const t = useT();
  if (!hydrated) return <PlannerSkeleton />;
  if (!plan) {
    return (
      <div className="container-page py-10">
        <EmptyState
          title={t("Pas encore de menu cette semaine")}
          description={t("Génère ton premier planning : 7 jours de repas économiques et la liste de courses qui va avec.")}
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
  const [selectedDay, setSelectedDay] = useState(() => planDays(plan.input) < 7 ? 0 : todayIndex());
  const [replacing, setReplacing] = useState<(PlannedMeal & { index: number }) | null>(null);
  const [limitOpen, setLimitOpen] = useState(false);
  const { fetchOptions, apply, guestLimitReached } = useMealReplacement(plan);
  const t = useT();
  const f = useFmt();
  const locale = useLocale();

  const costs = useMemo(() => computePlanCosts(plan.meals, plan.input, overrides), [plan.meals, plan.input, overrides]);
  const basketTotal = useMemo(
    () => shoppingTotals(buildShoppingList(plan.meals, plan.input, overrides), shoppingState).total,
    [plan.meals, plan.input, overrides, shoppingState],
  );
  // Les plats refusés depuis la génération ne sont pas proposés comme économies.
  const disliked = useAppStore((s) => s.profile.dislikedRecipes);
  const savings = useMemo(
    () => suggestSavings(plan.meals, { ...plan.input, dislikedRecipes: disliked ?? plan.input.dislikedRecipes }, overrides),
    [plan.meals, plan.input, overrides, disliked],
  );
  const dayCount = planDays(plan.input);

  const days = useMemo(() => {
    const byDay: { meal: PlannedMeal; index: number }[][] = Array.from({ length: planDays(plan.input) }, () => []);
    plan.meals.forEach((meal, index) => byDay[meal.day]?.push({ meal, index }));
    return byDay;
  }, [plan.meals, plan.input]);

  const closeReplace = useCallback(() => setReplacing(null), []);
  const openLimit = useCallback(() => setLimitOpen(true), []);

  const applySaving = async (mealIndex: number, recipeId: string) => {
    if (guestLimitReached()) {
      setLimitOpen(true);
      return;
    }
    await apply(mealIndex, recipeId);
    toast.success(t("Remplacement appliqué, budget recalculé."));
  };

  const over = basketTotal > plan.input.budget + 0.005;

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title={t("Mon planning de la semaine")}
        description={
          <span>
            {plan.weekStart && `${t("Semaine du {range}", { range: formatWeekRange(plan.weekStart, locale) })} · `}
            {t(plan.input.people > 1 ? "{meals} repas · {people} personnes" : "{meals} repas · {people} personne", { meals: plan.meals.length, people: plan.input.people })}
            {dayCount < 7 && ` · ${t("menu fin de mois sur {days} jours", { days: dayCount })}`}
          </span>
        }
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/generateur">
                <Sparkles />
                {t("Nouveau menu")}
              </Link>
            </Button>
            <ShareMenuButton plan={plan} />
            <Button asChild variant="outline">
              <Link href="/batch-cooking">
                <CookingPot />
                {t("Batch cooking")}
              </Link>
            </Button>
            <Button asChild>
              <Link href="/courses">
                <ShoppingBasket />
                {t("Liste de courses")}
              </Link>
            </Button>
          </>
        }
      />

      {over && (
        <Alert className="mb-6 rounded-3xl border-2 border-ink bg-warning-soft text-warning">
          <AlertTriangle />
          <AlertTitle>{t("Budget dépassé de {amount}", { amount: f.euro(basketTotal - plan.input.budget) })}</AlertTitle>
          <AlertDescription className="text-warning/90">
            {t("Applique les économies proposées, remplace un repas par une option « moins chère » ou indique dans ton profil les produits que tu as déjà.")}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          {/* Sélecteur de jour (mobile) */}
          <div className="-mx-4 mb-4 overflow-x-auto px-4 md:hidden" role="tablist" aria-label={t("Jours de la semaine")}>
            <div className="flex w-max gap-2">
              {Array.from({ length: dayCount }, (_, i) => i).map((i) => (
                <button
                  key={i}
                  role="tab"
                  aria-selected={selectedDay === i}
                  onClick={() => setSelectedDay(i)}
                  className={cn(
                    "flex min-w-14 flex-col items-center rounded-2xl border-2 px-3 py-2 text-xs transition",
                    selectedDay === i ? "border-ink bg-primary text-primary-foreground shadow-hard-sm" : "border-ink/25 bg-card",
                  )}
                >
                  <span className="font-heading text-base font-black">{dayCount < 7 ? t("J{n}", { n: i + 1 }) : f.dayShort(i)}</span>
                  <span className={cn("tabular", selectedDay === i ? "text-primary-foreground/75" : "text-muted-foreground")}>
                    {f.euro(costs.perDay[i])}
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
                  <h2 id={`day-${day}`} className="text-2xl font-black">
                    {dayCount < 7 ? t("Jour {n}", { n: day + 1 }) : f.dayName(day)}
                    {dayCount === 7 && day === todayIndex() && (
                      <span className="sticker ml-2 inline-block rotate-2 bg-mustard px-2.5 py-0.5 align-middle font-sans text-xs font-bold text-ink">
                        {t("Aujourd'hui")}
                      </span>
                    )}
                  </h2>
                  <span className="tabular text-sm text-muted-foreground">{t("{amount} consommés", { amount: f.euro(costs.perDay[day]) })}</span>
                </div>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-3">
                  {entries.map(({ meal, index }) => (
                    <MealCard
                      key={`${index}-${meal.recipeId}`}
                      meal={meal}
                      cost={costs.perMeal[index]}
                      leftover={
                        leftoverSourceIndex(plan.meals, index, plan.input) >= 0
                          ? "eat"
                          : leftoverTargetIndex(plan.meals, index, plan.input) >= 0
                            ? "cook"
                            : undefined
                      }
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
