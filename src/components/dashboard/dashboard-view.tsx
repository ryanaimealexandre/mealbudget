"use client";

import { CalendarClock, CalendarDays, Check, ChevronRight, CookingPot, Flame, Gift, PiggyBank, Refrigerator, ShoppingBasket, Sparkles, Trash2, Trophy, Utensils, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { MealReviewCard } from "@/components/reviews/meal-review-card";
import { BADGE_INFO } from "@/components/challenges/challenges-view";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/app-shell";
import { RecipeVisual } from "@/components/recipe/recipe-visual";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { InstallPrompt } from "@/components/pwa/pwa";
import { useAccount } from "@/lib/account/account-provider";
import { LIMITS } from "@/lib/billing/plans";
import { challengeStats } from "@/lib/challenges";
import { getRecipe } from "@/lib/catalog";
import { formatWeekRange, todayIndex } from "@/lib/dates";
import type { WeeklyPlan } from "@/lib/domain/types";
import { buildShoppingList, EMPTY_SHOPPING_STATE, shoppingTotals, suggestSavings } from "@/lib/engine";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useLocale, useT } from "@/lib/i18n/use-locale";
import { usePricingHref } from "@/components/layout/app-shell";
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
  const t = useT();

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title={t("Tableau de bord")}
        description={t("Ta semaine en un coup d'œil.")}
        actions={
          <Button asChild>
            <Link href="/generateur">
              <Sparkles />
              {plan ? t("Nouveau menu") : t("Générer mon menu")}
            </Link>
          </Button>
        }
      />
      <MealReviewCard />
      {plan ? (
        <CurrentWeek plan={plan} />
      ) : (
        <EmptyState
          title={t("Bienvenue sur MealBudget")}
          description={t("Génère ton premier menu : tu verras ici ton budget, tes dépenses estimées et ta progression de courses.")}
          action={onboarded ? { href: "/generateur", label: t("Générer mon menu") } : { href: "/onboarding", label: t("Configurer mon profil") }}
        />
      )}
      <InstallPrompt />
      <QuickLinks />
      <UsageAndHistory />
    </div>
  );
}

/** Raccourcis vers les fonctions secondaires (aussi accessibles sur mobile, où elles ne sont pas dans la barre). */
function QuickLinks() {
  const t = useT();
  const links = [
    {
      href: "/frigo",
      icon: Refrigerator,
      title: t("Vider mon frigo"),
      text: t("Des recettes avec ce qu'il te reste, sans courses ou presque."),
    },
    {
      href: "/fin-de-mois",
      icon: CalendarClock,
      title: t("Mode fin de mois"),
      text: t("Quelques jours de repas avec ce qu'il reste, pour presque rien."),
    },
    {
      href: "/defis",
      icon: Trophy,
      title: t("Défis"),
      text: t("Séries sous le budget et badges à débloquer."),
    },
    {
      href: "/batch-cooking",
      icon: CookingPot,
      title: t("Batch cooking du dimanche"),
      text: t("Cuisine en une fois les plats du début de semaine."),
    },
    {
      href: "/parrainage",
      icon: Gift,
      title: t("Parrainer un ami"),
      text: t("Offre 1 mois de Premium à un ami et gagne 1 mois."),
    },
  ];
  const tiles = ["bg-tomato text-white", "bg-mustard text-ink", "bg-basil text-white", "bg-pink text-ink", "bg-sky text-ink"];
  return (
    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {links.map(({ href, icon: Icon, title, text }, i) => (
        <Link
          key={href}
          href={href}
          className="press group flex items-center gap-3 rounded-3xl bg-card p-4 ring-[1.5px] ring-ink hover:shadow-hard"
        >
          <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-2xl ring-[1.5px] ring-ink", tiles[i % tiles.length])}>
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-heading text-[17px] font-bold">{title}</span>
            <span className="block text-sm text-muted-foreground">{text}</span>
          </span>
          <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}

function Stat({ icon: Icon, label, value, hint }: { icon: typeof Wallet; label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-3xl bg-card p-4 ring-[1.5px] ring-ink sm:p-5">
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </div>
      <p className="tabular mt-1 font-heading text-3xl font-black">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Grande carte « Il te reste » : la récompense visible de la semaine. */
function BudgetCard({ plan, total }: { plan: WeeklyPlan; total: number }) {
  const t = useT();
  const f = useFmt();
  const locale = useLocale();
  const budget = plan.input.budget;
  const over = total > budget + 0.005;
  const ratio = budget > 0 ? Math.min(1, total / budget) : 1;
  return (
    <section
      aria-labelledby="budget-left"
      className={cn("rounded-[1.75rem] p-5 text-white shadow-hard-lg ring-2 ring-ink sm:p-6", over ? "bg-ink" : "bg-primary")}
    >
      <p id="budget-left" className="flex items-center justify-between gap-2 text-sm font-semibold text-white/90">
        {over ? t("Au-dessus du budget de") : t("Il te reste cette semaine")}
        {plan.weekStart && <span className="text-xs font-medium text-white/75">{formatWeekRange(plan.weekStart, locale)}</span>}
      </p>
      <p className="tabular mt-1 font-heading text-6xl leading-none font-black tracking-tight sm:text-7xl">
        {f.euro(Math.abs(budget - total))}
      </p>
      <p className="mt-2 text-sm text-white/90">
        {t("{spent} prévus sur {budget} de budget", { spent: f.euro(total), budget: f.euro(budget) })}
      </p>
      <div className="mt-4 h-3.5 overflow-hidden rounded-full bg-white/25" aria-hidden="true">
        <div className="h-full rounded-full bg-mustard ring-2 ring-ink" style={{ width: `${Math.max(6, ratio * 100)}%` }} />
      </div>
    </section>
  );
}

/** Série de semaines sous le budget et prochain badge (calculés à partir des tickets saisis). */
function StreakCard() {
  const plans = useAppStore((s) => s.plans);
  const stats = useMemo(() => challengeStats(plans), [plans]);
  const next = stats.badges.find((b) => !b.earned);
  const t = useT();
  const dots = 8;
  return (
    <section aria-labelledby="streak" className="flex flex-col gap-4 rounded-[1.75rem] bg-mustard p-5 ring-2 ring-ink sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex size-12 shrink-0 -rotate-6 items-center justify-center rounded-2xl bg-tomato text-ink ring-2 ring-ink">
          <Flame className="size-7 fill-current" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 id="streak" className="font-heading text-2xl leading-tight font-black">
            {stats.streak === 0
              ? t("Lance ta série !")
              : t(stats.streak > 1 ? "{count} semaines" : "{count} semaine", { count: stats.streak })}
          </h2>
          <p className="text-sm font-medium">{stats.streak === 0 ? t("Une case par semaine sous le budget.") : t("sous le budget, d'affilée")}</p>
        </div>
      </div>
      <ol className="flex justify-between" aria-label={t("Série en cours")}>
        {Array.from({ length: dots }, (_, i) => {
          const done = i < Math.min(stats.streak, dots);
          return (
            <li
              key={i}
              className={cn("flex size-8 items-center justify-center rounded-full ring-2 ring-ink", done ? "bg-ink text-mustard" : "bg-transparent")}
            >
              {done ? <Check className="size-4" strokeWidth={3} aria-hidden="true" /> : null}
            </li>
          );
        })}
      </ol>
      {stats.streak === 0 && (
        <p className="text-sm">{t("Note le montant de ton ticket de caisse sur la liste de courses pour lancer ta série.")}</p>
      )}
      {next && (
        <Link href="/defis" className="press flex items-center gap-3 rounded-2xl bg-paper p-3 ring-[1.5px] ring-ink hover:shadow-hard-sm">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-basil text-white">
            <Trophy className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">
              {t("Prochain badge : {badge}", { badge: t(BADGE_INFO[next.id].title) })} · {next.progress.value}/{next.progress.goal}
            </span>
            <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-ink/10">
              <span className="block h-full rounded-full bg-basil" style={{ width: `${(next.progress.value / next.progress.goal) * 100}%` }} />
            </span>
          </span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </section>
  );
}

function CurrentWeek({ plan }: { plan: WeeklyPlan }) {
  const overrides = useAppStore((s) => s.priceOverrides);
  const shopping = useAppStore((s) => s.shopping[plan.id] ?? EMPTY_SHOPPING_STATE);
  const list = useMemo(() => buildShoppingList(plan.meals, plan.input, overrides), [plan, overrides]);
  const totals = shoppingTotals(list, shopping);
  const savings = useMemo(() => suggestSavings(plan.meals, plan.input, overrides), [plan, overrides]);
  const today = todayIndex();
  const todayMeals = plan.meals.filter((m) => m.day === today);
  const t = useT();
  const f = useFmt();
  const locale = useLocale();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.25fr)_1fr]">
        <BudgetCard plan={plan} total={totals.total} />
        <StreakCard />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.25fr)_1fr]">
        <section className="rounded-[1.75rem] bg-card p-5 ring-[1.5px] ring-ink" aria-labelledby="today">
          <div className="flex items-center justify-between">
            <h2 id="today" className="text-xl font-bold">
              {t("Au menu aujourd'hui")}
            </h2>
            <Link href="/planning" className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground">
              {t("Planning")} <ChevronRight className="size-4" />
            </Link>
          </div>
          <ul className="mt-4 space-y-2">
            {todayMeals.map((m) => {
              const r = getRecipe(m.recipeId);
              return (
                <li key={m.slot}>
                  <Link
                    href={locale === "en" ? f.recipeHref(r) : f.recipeHref(r, m.servings)}
                    className="flex items-center gap-3 rounded-2xl p-2 hover:bg-secondary"
                  >
                    <RecipeVisual recipe={r} size="sm" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">{f.slot(m.slot)}</p>
                      <p className="truncate font-heading text-lg font-bold">{f.recipeName(r)}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-[1.75rem] bg-ink p-5 text-paper" aria-labelledby="shopping-progress">
          <div className="flex items-baseline justify-between gap-2">
            <h2 id="shopping-progress" className="text-xl font-bold">
              {t("Progression des courses")}
            </h2>
            <p className="tabular text-lg font-bold text-mustard">{Math.round(totals.progress * 100)} %</p>
          </div>
          <p className="mt-1 text-sm text-paper/75">
            {t(totals.checkedCount > 1 ? "{checked} produits achetés sur {count}" : "{checked} produit acheté sur {count}", { checked: totals.checkedCount, count: totals.count })}
          </p>
          <Progress
            value={totals.progress * 100}
            className="mt-4 h-3 bg-white/15 [&>[data-slot=progress-indicator]]:rounded-full [&>[data-slot=progress-indicator]]:bg-mustard"
            aria-label={t("Progression des courses")}
          />
          <Button asChild variant="secondary" className="mt-5 w-full">
            <Link href="/courses">
              <ShoppingBasket />
              {t("Ouvrir la liste de courses")}
            </Link>
          </Button>
        </section>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat icon={Utensils} label={t("Repas planifiés")} value={String(plan.meals.length)} hint={t("{people} pers. · 7 jours", { people: plan.input.people })} />
        <Stat
          icon={PiggyBank}
          label={t("Économies potentielles")}
          value={f.euro(savings.total > 0 ? savings.total : 0)}
          hint={savings.total > 0 ? t("{count} remplacement(s) proposé(s)", { count: savings.suggestions.length }) : t("Menu déjà optimisé")}
        />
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
  const t = useT();
  const f = useFmt();
  const locale = useLocale();
  const pricingHref = usePricingHref();

  const limitDays = LIMITS[tier].historyWeeks * 7;
  const [cutoff] = useState(() => Date.now() - limitDays * 86_400_000);
  const visible = tier === "premium" ? plans : plans.filter((p) => new Date(p.createdAt).getTime() >= cutoff);
  const hidden = plans.length - visible.length;

  return (
    <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <section className="rounded-[1.75rem] bg-card p-5 ring-[1.5px] ring-ink" aria-labelledby="usage">
        <h2 id="usage" className="font-semibold">
          {t("Ton offre")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{tier === "premium" ? t("Premium : tout est illimité.") : t("Gratuit")}</p>
        {tier !== "premium" && !user && (
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <div className="flex justify-between">
                <dt>{t("Générations cette semaine")}</dt>
                <dd className="tabular">
                  {Math.min(used.generations, LIMITS.free.generationsPerWeek)}/{LIMITS.free.generationsPerWeek}
                </dd>
              </div>
              <Progress value={(Math.min(used.generations, 1) / LIMITS.free.generationsPerWeek) * 100} className="mt-1.5 h-1.5" />
            </div>
            <div>
              <div className="flex justify-between">
                <dt>{t("Remplacements cette semaine")}</dt>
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
            <Link href={pricingHref}>{t("Passer Premium")}</Link>
          </Button>
        )}
      </section>

      <section className="rounded-[1.75rem] bg-card p-5 ring-[1.5px] ring-ink" aria-labelledby="history">
        <h2 id="history" className="font-semibold">
          {t("Historique des semaines")}
        </h2>
        {visible.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">{t("Tes menus générés apparaîtront ici.")}</p>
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
                      {p.weekStart ? t("Semaine du {range}", { range: formatWeekRange(p.weekStart, locale) }) : t("Menu")}
                      {p.id === currentId && (
                        <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">{t("En cours")}</span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t("{meals} repas · {people} pers. · panier {total} / {budget}", { meals: p.meals.length, people: p.input.people, total: f.euro(p.summary.shoppingTotal), budget: f.euro(p.summary.budget) })}
                    </p>
                  </button>
                  <span className={cn("hidden text-xs font-medium sm:inline", over ? "text-warning" : "text-success")}>
                    {over ? t("Au-dessus") : t("Dans le budget")}
                  </span>
                  <Button variant="ghost" size="icon-sm" aria-label={t("Supprimer ce menu")} onClick={() => setToDelete(p)}>
                    <Trash2 />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
        {hidden > 0 && (
          <p className="mt-3 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
            {t("{count} menu(s) plus ancien(s) masqué(s). L'historique complet est inclus dans", { count: hidden })}{" "}
            <Link href={pricingHref} className="underline">
              Premium
            </Link>
            .
          </p>
        )}
      </section>

      <Dialog open={Boolean(toDelete)} onOpenChange={(o) => !o && setToDelete(null)}>
        <DialogContent className="rounded-2xl sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{t("Supprimer ce menu ?")}</DialogTitle>
            <DialogDescription>{t("Le menu et sa liste de courses seront supprimés définitivement.")}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setToDelete(null)}>
              {t("Annuler")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (!toDelete) return;
                deletePlan(toDelete.id);
                if (toDelete.remoteId) void deleteRemotePlan(toDelete.remoteId);
                setToDelete(null);
                toast.success(t("Menu supprimé"));
              }}
            >
              {t("Supprimer")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
