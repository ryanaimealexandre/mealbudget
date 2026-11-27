"use client";

import { CalendarDays, ChevronRight, PiggyBank, ShoppingBasket, Sparkles, Trash2, Utensils, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/app-shell";
import { RecipeVisual } from "@/components/recipe/recipe-visual";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccount } from "@/lib/account/account-provider";
import { LIMITS } from "@/lib/billing/plans";
import { getRecipe } from "@/lib/catalog";
import { formatWeekRange, todayIndex } from "@/lib/dates";
import type { WeeklyPlan } from "@/lib/domain/types";
import { buildShoppingList, EMPTY_SHOPPING_STATE, shoppingTotals, suggestSavings } from "@/lib/engine";
import { euro, SLOT_LABELS } from "@/lib/format";
import { useAppStore, useCurrentPlan, useHydrated, weeklyUsage } from "@/lib/store/app-store";
import { deleteRemotePlan } from "@/lib/sync/cloud";
import { cn } from "@/lib/utils";

export function DashboardView() {
  const hydrated = useHydrated();
  if (!hydrated) {
    return (
      <div className="container-page space-y-4 py-6">
        <Skeleton className="h-9 w-56" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }
  return <Dashboard />;
}

function Dashboard() {
  const plan = useCurrentPlan();
  const onboarded = useAppStore((s) => s.onboarded);

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title="Tableau de bord"
        description="Ta semaine en un coup d'œil."
        actions={
          <Button asChild>
            <Link href="/generateur">
              <Sparkles />
              {plan ? "Nouveau menu" : "Générer mon menu"}
            </Link>
          </Button>
        }
      />
      {plan ? (
        <CurrentWeek plan={plan} />
      ) : (
        <EmptyState
          title="Bienvenue sur MealBudget"
          description="Génère ton premier menu : tu verras ici ton budget, tes dépenses estimées et ta progression de courses."
          action={onboarded ? { href: "/generateur", label: "Générer mon menu" } : { href: "/onboarding", label: "Configurer mon profil" }}
        />
      )}
      <UsageAndHistory />
    </div>
  );
}

function Stat({ icon: Icon, label, value, hint, tone }: { icon: typeof Wallet; label: string; value: string; hint?: string; tone?: "warn" | "good" }) {
  return (
    <div className="rounded-2xl bg-card p-4 ring-1 ring-border sm:p-5">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </div>
      <p className={cn("tabular mt-2 text-2xl font-semibold", tone === "warn" && "text-warning", tone === "good" && "text-success")}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function CurrentWeek({ plan }: { plan: WeeklyPlan }) {
  const overrides = useAppStore((s) => s.priceOverrides);
  const shopping = useAppStore((s) => s.shopping[plan.id] ?? EMPTY_SHOPPING_STATE);
  const list = useMemo(() => buildShoppingList(plan.meals, plan.input, overrides), [plan, overrides]);
  const totals = shoppingTotals(list, shopping);
  const savings = useMemo(() => suggestSavings(plan.meals, plan.input, overrides), [plan, overrides]);
  const over = totals.total > plan.input.budget + 0.005;
  const today = todayIndex();
  const todayMeals = plan.meals.filter((m) => m.day === today);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Wallet} label="Budget de la semaine" value={euro(plan.input.budget)} hint={plan.weekStart ? formatWeekRange(plan.weekStart) : undefined} />
        <Stat
          icon={ShoppingBasket}
          label="Dépenses estimées"
          value={euro(totals.total)}
          hint={over ? `+${euro(totals.total - plan.input.budget)} au-dessus` : `${euro(plan.input.budget - totals.total)} de marge`}
          tone={over ? "warn" : "good"}
        />
        <Stat icon={Utensils} label="Repas planifiés" value={String(plan.meals.length)} hint={`${plan.input.people} pers. · 7 jours`} />
        <Stat
          icon={PiggyBank}
          label="Économies potentielles"
          value={savings.total > 0 ? euro(savings.total) : "0 €"}
          hint={savings.total > 0 ? `${savings.suggestions.length} remplacement(s) proposé(s)` : "Menu déjà optimisé"}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.3fr)_1fr]">
        <section className="rounded-2xl bg-card p-5 ring-1 ring-border" aria-labelledby="today">
          <div className="flex items-center justify-between">
            <h2 id="today" className="font-semibold">
              Au menu aujourd&apos;hui
            </h2>
            <Link href="/planning" className="flex items-center text-sm text-muted-foreground hover:text-foreground">
              Planning <ChevronRight className="size-4" />
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {todayMeals.map((m) => {
              const r = getRecipe(m.recipeId);
              return (
                <li key={m.slot}>
                  <Link href={`/recettes/${r.slug}${m.servings > 1 ? `?portions=${m.servings}` : ""}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted">
                    <RecipeVisual recipe={r} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{SLOT_LABELS[m.slot]}</p>
                      <p className="truncate font-medium">{r.name}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl bg-card p-5 ring-1 ring-border" aria-labelledby="shopping-progress">
          <h2 id="shopping-progress" className="font-semibold">
            Progression des courses
          </h2>
          <p className="tabular mt-3 text-3xl font-semibold">{Math.round(totals.progress * 100)} %</p>
          <p className="text-sm text-muted-foreground">
            {totals.checkedCount} produit{totals.checkedCount > 1 ? "s" : ""} acheté{totals.checkedCount > 1 ? "s" : ""} sur {totals.count}
          </p>
          <Progress value={totals.progress * 100} className="mt-4 h-2.5 [&>[data-slot=progress-indicator]]:bg-brand-500" aria-label="Progression des courses" />
          <Button asChild variant="outline" className="mt-5 w-full">
            <Link href="/courses">
              <ShoppingBasket />
              Ouvrir la liste de courses
            </Link>
          </Button>
        </section>
      </div>
    </div>
  );
}

function UsageAndHistory() {
  const router = useRouter();
  const { tier, user } = useAccount();
  const plans = useAppStore((s) => s.plans);
  const currentId = useAppStore((s) => s.currentPlanId);
  const usage = useAppStore((s) => s.usage);
  const setCurrentPlan = useAppStore((s) => s.setCurrentPlan);
  const deletePlan = useAppStore((s) => s.deletePlan);
  const [toDelete, setToDelete] = useState<WeeklyPlan | null>(null);
  const used = weeklyUsage(usage);

  const limitDays = LIMITS[tier].historyWeeks * 7;
  const [cutoff] = useState(() => Date.now() - limitDays * 86_400_000);
  const visible = tier === "premium" ? plans : plans.filter((p) => new Date(p.createdAt).getTime() >= cutoff);
  const hidden = plans.length - visible.length;

  return (
    <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <section className="rounded-2xl bg-card p-5 ring-1 ring-border" aria-labelledby="usage">
        <h2 id="usage" className="font-semibold">
          Ton offre
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{tier === "premium" ? "Premium : tout est illimité." : "Gratuit"}</p>
        {tier !== "premium" && !user && (
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <div className="flex justify-between">
                <dt>Générations cette semaine</dt>
                <dd className="tabular">
                  {Math.min(used.generations, LIMITS.free.generationsPerWeek)}/{LIMITS.free.generationsPerWeek}
                </dd>
              </div>
              <Progress value={(Math.min(used.generations, 1) / LIMITS.free.generationsPerWeek) * 100} className="mt-1.5 h-1.5" />
            </div>
            <div>
              <div className="flex justify-between">
                <dt>Remplacements cette semaine</dt>
                <dd className="tabular">
                  {Math.min(used.replacements, LIMITS.free.replacementsPerWeek)}/{LIMITS.free.replacementsPerWeek}
                </dd>
              </div>
              <Progress value={(Math.min(used.replacements, 3) / LIMITS.free.replacementsPerWeek) * 100} className="mt-1.5 h-1.5" />
            </div>
          </dl>
        )}
        {tier !== "premium" && (
          <Button asChild variant="secondary" className="mt-5 w-full">
            <Link href="/tarifs">Passer Premium</Link>
          </Button>
        )}
      </section>

      <section className="rounded-2xl bg-card p-5 ring-1 ring-border" aria-labelledby="history">
        <h2 id="history" className="font-semibold">
          Historique des semaines
        </h2>
        {visible.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Tes menus générés apparaîtront ici.</p>
        ) : (
          <ul className="mt-3 divide-y">
            {visible.map((p) => {
              const over = p.summary.shoppingTotal > p.summary.budget + 0.005;
              return (
                <li key={p.id} className="flex items-center gap-3 py-3">
                  <CalendarDays className="size-5 shrink-0 text-muted-foreground" />
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-left"
                    onClick={() => {
                      setCurrentPlan(p.id);
                      router.push("/planning");
                    }}
                  >
                    <p className="truncate text-sm font-medium">
                      {p.weekStart ? `Semaine du ${formatWeekRange(p.weekStart)}` : "Menu"}
                      {p.id === currentId && (
                        <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">En cours</span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {p.meals.length} repas · {p.input.people} pers. · panier {euro(p.summary.shoppingTotal)} / {euro(p.summary.budget)}
                    </p>
                  </button>
                  <span className={cn("hidden text-xs font-medium sm:inline", over ? "text-warning" : "text-success")}>
                    {over ? "Au-dessus" : "Dans le budget"}
                  </span>
                  <Button variant="ghost" size="icon-sm" aria-label="Supprimer ce menu" onClick={() => setToDelete(p)}>
                    <Trash2 />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
        {hidden > 0 && (
          <p className="mt-3 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
            {hidden} menu(s) plus ancien(s) masqué(s). L&apos;historique complet est inclus dans{" "}
            <Link href="/tarifs" className="underline">
              Premium
            </Link>
            .
          </p>
        )}
      </section>

      <Dialog open={Boolean(toDelete)} onOpenChange={(o) => !o && setToDelete(null)}>
        <DialogContent className="rounded-2xl sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Supprimer ce menu ?</DialogTitle>
            <DialogDescription>Le menu et sa liste de courses seront supprimés définitivement.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setToDelete(null)}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (!toDelete) return;
                deletePlan(toDelete.id);
                if (toDelete.remoteId) void deleteRemotePlan(toDelete.remoteId);
                setToDelete(null);
                toast.success("Menu supprimé");
              }}
            >
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
