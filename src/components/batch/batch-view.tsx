"use client";

import { Carrot, ChefHat, Clock, CookingPot, Refrigerator, Snowflake, Wheat } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/app-shell";
import { RecipeVisual } from "@/components/recipe/recipe-visual";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getIngredient, getRecipe } from "@/lib/catalog";
import { batchCookingPlan, type BatchDish } from "@/lib/engine";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useLocale, useT } from "@/lib/i18n/use-locale";
import { useCurrentPlan, useHydrated } from "@/lib/store/app-store";

/** Page « Batch cooking » : la session de cuisine du dimanche pour le début de semaine. */
export function BatchView() {
  const hydrated = useHydrated();
  const plan = useCurrentPlan();
  const t = useT();
  if (!hydrated) {
    return (
      <div className="container-page space-y-4 py-6">
        <Skeleton className="h-9 w-60" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }
  if (!plan) {
    return (
      <div className="container-page py-10">
        <EmptyState
          title={t("Pas encore de menu cette semaine")}
          description={t("Génère ton menu : on te prépare ensuite ta session de batch cooking du dimanche.")}
          action={{ href: "/generateur", label: t("Générer mon menu") }}
          icon={<CookingPot className="size-6" />}
        />
      </div>
    );
  }
  return <BatchContent />;
}

function BatchContent() {
  const plan = useCurrentPlan()!;
  const t = useT();
  const f = useFmt();
  const batch = useMemo(() => batchCookingPlan(plan.meals, plan.input), [plan.meals, plan.input]);

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title="Batch cooking du dimanche"
        description="Cuisine en une fois les plats du début de semaine : tu n'as plus qu'à réchauffer jusqu'à mercredi."
      />

      {batch.session.length === 0 ? (
        <div className="space-y-6">
          <p className="rounded-2xl border border-dashed p-6 text-sm text-muted-foreground">
            {t("Aucun plat de ton menu du lundi au mercredi ne se conserve bien plusieurs jours. Active les « Restes du lendemain » ou génère un nouveau menu pour en avoir.")}
          </p>
          <LaterList dishes={batch.later} />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            <Step n={1} icon={Carrot} title={t("Laver et couper les légumes")} hidden={batch.chop.length === 0}>
              <ItemList items={batch.chop} />
            </Step>
            <Step n={2} icon={Wheat} title={t("Cuire les féculents en une seule fois")} hidden={batch.starches.length === 0}>
              <ItemList items={batch.starches} />
              <p className="mt-2 text-xs text-muted-foreground">{t("Égoutte, ajoute un filet d'huile pour éviter qu'ils collent, puis laisse refroidir.")}</p>
            </Step>
            <Step n={3} icon={ChefHat} title={t("Cuisiner les plats, du plus long au plus court")}>
              <ul className="space-y-2">
                {batch.session.map((d) => (
                  <DishRow key={d.recipeId} dish={d} />
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">{t("Lance le plat le plus long d'abord : tu prépares les suivants pendant qu'il cuit.")}</p>
            </Step>
            <Step n={4} icon={Refrigerator} title={t("Refroidir, mettre en boîtes, étiqueter")}>
              <p className="text-sm">
                {t("Laisse refroidir moins de 2 h, répartis par repas dans des boîtes hermétiques et note le jour dessus. Au frigo, tout se garde jusqu'à mercredi.")}
              </p>
              <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
                <Snowflake className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                {t("Un repas prévu plus tard ? Mets sa boîte au congélateur et sors-la au frigo la veille.")}
              </p>
            </Step>
            <LaterList dishes={batch.later} />
          </div>

          <aside className="h-fit space-y-3 rounded-2xl bg-brand-700 p-5 text-primary-foreground lg:sticky lg:top-6">
            <h2 className="text-sm text-primary-foreground/75">{t("Ta session du dimanche")}</h2>
            <p className="flex items-center gap-2 text-3xl font-semibold">
              <Clock className="size-6" aria-hidden="true" />
              {t("≈ {minutes}", { minutes: f.minutes(batch.minutes) })}
            </p>
            <p className="text-sm text-primary-foreground/85">
              {t("{dishes} plats · {meals} repas prêts d'avance", { dishes: batch.session.length, meals: batch.mealsCovered })}
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}

function Step({
  n,
  icon: Icon,
  title,
  hidden,
  children,
}: {
  n: number;
  icon: typeof Carrot;
  title: string;
  hidden?: boolean;
  children: React.ReactNode;
}) {
  if (hidden) return null;
  return (
    <section className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
      <h2 className="mb-3 flex items-center gap-2 font-semibold">
        <span className="flex size-7 items-center justify-center rounded-full bg-brand-50 text-sm text-brand-700">{n}</span>
        <Icon className="size-4 text-brand-500" aria-hidden="true" />
        {title}
      </h2>
      {children}
    </section>
  );
}

function ItemList({ items }: { items: { id: string; qty: number }[] }) {
  const f = useFmt();
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((i) => (
        <li key={i.id} className="rounded-full bg-muted px-3 py-1 text-sm">
          {f.ingredientName(i.id)} · <span className="tabular">{f.qty(i.qty, getIngredient(i.id))}</span>
        </li>
      ))}
    </ul>
  );
}

function useDishHref() {
  const f = useFmt();
  const locale = useLocale();
  return (d: BatchDish) => {
    const recipe = getRecipe(d.recipeId);
    return locale === "en" ? f.recipeHref(recipe) : `/recettes/${recipe.slug}${d.portions > 1 ? `?portions=${d.portions}` : ""}`;
  };
}

function DishRow({ dish }: { dish: BatchDish }) {
  const t = useT();
  const f = useFmt();
  const href = useDishHref();
  const recipe = getRecipe(dish.recipeId);
  return (
    <li>
      <Link href={href(dish)} className="flex items-center gap-3 rounded-xl p-2 ring-[1.5px] ring-ink transition hover:bg-muted/50">
        <RecipeVisual recipe={recipe} size="sm" className="size-11 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{f.recipeName(recipe)}</span>
          <span className="block text-xs text-muted-foreground">
            {t(dish.portions > 1 ? "{portions} portions · {minutes} · pour {days}" : "{portions} portion · {minutes} · pour {days}", {
              portions: dish.portions,
              minutes: f.minutes(dish.minutes),
              days: dish.days.map((d) => f.dayName(d)).join(", "),
            })}
          </span>
        </span>
      </Link>
    </li>
  );
}

function LaterList({ dishes }: { dishes: BatchDish[] }) {
  const t = useT();
  const f = useFmt();
  const href = useDishHref();
  if (dishes.length === 0) return null;
  return (
    <section>
      <h2 className="mb-1 font-semibold">{t("Le reste de la semaine")}</h2>
      <p className="mb-3 text-sm text-muted-foreground">{t("Ces plats sont meilleurs frais : prépare-les le jour même.")}</p>
      <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card ring-[1.5px] ring-ink">
        {dishes.map((d) => (
          <li key={d.recipeId}>
            <Link href={href(d)} className="flex items-center justify-between gap-3 p-3 text-sm hover:bg-muted/50">
              <span className="font-medium">{f.recipeName(getRecipe(d.recipeId))}</span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {d.days.map((day) => f.dayShort(day)).join(", ")} · {f.minutes(d.minutes)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Button asChild variant="link" className="mt-2 px-0">
        <Link href="/planning">{t("Voir mon planning")}</Link>
      </Button>
    </section>
  );
}
