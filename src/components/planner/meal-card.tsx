"use client";

import { Clock, CookingPot, Flame, RefreshCw, Repeat2 } from "lucide-react";
import Link from "next/link";
import { DislikeButton } from "@/components/recipe/dislike-button";
import { FavoriteButton } from "@/components/recipe/favorite-button";
import { RecipeVisual } from "@/components/recipe/recipe-visual";
import { Button } from "@/components/ui/button";
import { getRecipe } from "@/lib/catalog";
import type { MealCost } from "@/lib/engine";
import type { PlannedMeal } from "@/lib/domain/types";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useLocale, useT } from "@/lib/i18n/use-locale";

export function MealCard({
  meal,
  cost,
  onReplace,
  leftover,
}: {
  meal: PlannedMeal;
  cost: MealCost;
  onReplace: () => void;
  /** « cook » : dîner cuisiné en double pour le lendemain ; « eat » : déjeuner = restes de la veille. */
  leftover?: "cook" | "eat";
}) {
  const recipe = getRecipe(meal.recipeId);
  const t = useT();
  const f = useFmt();
  const locale = useLocale();
  // Le dîner « en double » se cuisine pour 2 repas : la recette s'ouvre avec le double de portions.
  const portions = leftover === "cook" ? meal.servings * 2 : meal.servings;
  const href = locale === "en" ? f.recipeHref(recipe) : `/recettes/${recipe.slug}${portions > 1 ? `?portions=${portions}` : ""}`;
  return (
    <article className="group flex flex-col gap-3 rounded-2xl bg-card p-3 ring-1 ring-border transition hover:shadow-md">
      <div className="flex items-start gap-3">
        <RecipeVisual recipe={recipe} size="sm" className="size-14 shrink-0 text-3xl" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{f.slot(meal.slot)}</p>
          <h3 className="leading-snug font-medium">
            <Link href={href} className="hover:text-brand-500">
              {f.recipeName(recipe)}
            </Link>
          </h3>
          {leftover === "eat" && (
            <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700">
              <Repeat2 className="size-3" aria-hidden="true" />
              {t("Restes d'hier soir")}
            </p>
          )}
          {leftover === "cook" && (
            <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
              <CookingPot className="size-3" aria-hidden="true" />
              {t("Cuisine x2 : la moitié pour demain midi")}
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-col gap-1.5">
          <FavoriteButton recipeId={recipe.id} recipeName={f.recipeName(recipe)} className="size-8 shadow-none" />
          <DislikeButton recipeId={recipe.id} recipeName={f.recipeName(recipe)} onDisliked={onReplace} className="size-8 shadow-none" />
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-lg bg-muted/70 px-2 py-1.5">
          <dt className="text-muted-foreground">{t("Portion")}</dt>
          <dd className="tabular font-semibold">{f.euro(cost.costPerPortion)}</dd>
        </div>
        <div className="rounded-lg bg-muted/70 px-2 py-1.5">
          <dt className="sr-only">{t("Temps")}</dt>
          <dd className="flex items-center gap-1 font-medium">
            <Clock className="size-3" />
            {leftover === "eat" ? t("2 min") : f.minutes(recipe.prepMinutes)}
          </dd>
          <dd className="text-muted-foreground">{leftover === "eat" ? t("à réchauffer") : f.difficulty(recipe.difficulty)}</dd>
        </div>
        <div className="rounded-lg bg-muted/70 px-2 py-1.5">
          <dt className="sr-only">Calories</dt>
          <dd className="flex items-center gap-1 font-medium">
            <Flame className="size-3" />~{cost.kcalPerPortion}
          </dd>
          <dd className="text-muted-foreground">kcal</dd>
        </div>
      </dl>
      <div className="mt-auto flex gap-2">
        <Button asChild variant="outline" size="sm" className="flex-1">
          <Link href={href}>{t("Recette")}</Link>
        </Button>
        <Button variant="secondary" size="sm" className="flex-1" onClick={onReplace}>
          <RefreshCw />
          {t("Remplacer")}
        </Button>
      </div>
    </article>
  );
}
