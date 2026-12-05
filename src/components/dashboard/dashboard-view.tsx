"use client";

import { CalendarClock, CalendarDays, ChevronRight, CookingPot, Gift, PiggyBank, Refrigerator, ShoppingBasket, Sparkles, Trash2, Trophy, Utensils, Wallet } from "lucide-react";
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
import { InstallPrompt } from "@/components/pwa/pwa";
import { useAccount } from "@/lib/account/account-provider";
import { LIMITS } from "@/lib/billing/plans";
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
  return (
    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {links.map(({ href, icon: Icon, title, text }) => (
        <Link
          key={href}
          href={href}
          className="group flex items-center gap-3 rounded-2xl bg-card p-4 ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-medium group-hover:text-brand-500">{title}</span>
            <span className="block text-sm text-muted-foreground">{text}</span>
          </span>
          <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
        </Link>
      ))}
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
  const t = useT();
  const f = useFmt();
  const locale = useLocale();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Wallet} label={t("Budget de la semaine")} value={f.euro(plan.input.budget)} hint={plan.weekStart ? formatWeekRange(plan.weekStart, locale) : undefined} />
        <Stat
          icon={ShoppingBasket}
          label={t("Dépenses estimées")}
          value={f.euro(totals.total)}
          hint={over ? t("+{amount} au-dessus", { amount: f.euro(totals.total - plan.input.budget) }) : t("{amount} de marge", { amount: f.euro(plan.input.budget - totals.total) })}
          tone={over ? "warn" : "good"}
        />
        <Stat icon={Utensils} label={t("Repas planifiés")} value={String(plan.meals.length)} hint={t("{people} pers. · 7 jours", { people: plan.input.people })} />
        <Stat
          icon={PiggyBank}
          label={t("Économies potentielles")}
          value={f.euro(savings.total > 0 ? savings.total : 0)}
          hint={savings.total > 0 ? t("{count} remplacement(s) proposé(s)", { count: savings.suggestions.length }) : t("Menu déjà optimisé")}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.3fr)_1fr]">
        <section className="rounded-2xl bg-card p-5 ring-1 ring-border" aria-labelledby="today">
          <div className="flex items-center justify-between">
            <h2 id="today" className="font-semibold">
              {t("Au menu aujourd'hui")}
            </h2>
            <Link href="/planning" className="flex items-center text-sm text-muted-foreground hover:text-foreground">
              {t("Planning")} <ChevronRight className="size-4" />
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {todayMeals.map((m) => {
              const r = getRecipe(m.recipeId);
              return (
                <li key={m.slot}>
                  <Link href={locale === "en" ? f.recipeHref(r) : `/recettes/${r.slug}${m.servings > 1 ? `?portions=${m.servings}` : ""}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted">
                    <RecipeVisual recipe={r} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{f.slot(m.slot)}</p>
                      <p className="truncate font-medium">{f.recipeName(r)}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl bg-card p-5 ring-1 ring-border" aria-labelledby="shopping-progress">
          <h2 id="shopping-progress" className="font-semibold">
            {t("Progression des courses")}
          </h2>
          <p className="tabular mt-3 text-3xl font-semibold">{Math.round(totals.progress * 100)} %</p>
          <p className="text-sm text-muted-foreground">
            {t(totals.checkedCount > 1 ? "{checked} produits achetés sur {count}" : "{checked} produit acheté sur {count}", { checked: totals.checkedCount, count: totals.count })}
          </p>
          <Progress value={totals.progress * 100} className="mt-4 h-2.5 [&>[data-slot=progress-indicator]]:bg-brand-500" aria-label={t("Progression des courses")} />
          <Button asChild variant="outline" className="mt-5 w-full">
            <Link href="/courses">
              <ShoppingBasket />
              {t("Ouvrir la liste de courses")}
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
      <section className="rounded-2xl bg-card p-5 ring-1 ring-border" aria-labelledby="usage">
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

      <section className="rounded-2xl bg-card p-5 ring-1 ring-border" aria-labelledby="history">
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
