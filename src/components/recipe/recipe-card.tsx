"use client";

import { Clock, Euro, Flame } from "lucide-react";
import Link from "next/link";
import { recipeFacts } from "@/lib/catalog";
import type { Recipe } from "@/lib/domain/types";
import type { Locale } from "@/lib/i18n/locale";
import { fmtFor } from "@/lib/i18n/use-fmt";
import { useLocale } from "@/lib/i18n/use-locale";
import { FavoriteButton } from "./favorite-button";
import { RecipeVisual } from "./recipe-visual";
import { SeasonBadge } from "./season-badge";

/**
 * Carte de recette (catalogue, mode étudiant, pages SEO).
 * `locale` force la langue (pages publiques françaises) ; sinon, langue choisie dans l'application.
 */
export function RecipeCard({ recipe, locale: forced }: { recipe: Recipe; locale?: Locale }) {
  const preferred = useLocale();
  const f = fmtFor(forced ?? preferred);
  const facts = recipeFacts(recipe);
  const name = f.recipeName(recipe);
  return (
    <div className="relative">
      <FavoriteButton recipeId={recipe.id} recipeName={name} className="absolute top-5 right-5 z-10" />
      <Link
        href={f.recipeHref(recipe)}
        className="group flex h-full flex-col gap-3 rounded-2xl bg-card p-3 ring-[1.5px] ring-ink press hover:shadow-hard"
      >
        <RecipeVisual recipe={recipe} />
        <div className="space-y-1.5 px-1 pb-1">
          <h3 className="leading-snug font-medium group-hover:text-brand-500">{name}</h3>
          <p className="line-clamp-2 text-xs text-muted-foreground">{f.recipeDescription(recipe)}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <Euro className="size-3.5" />≈ {f.euro(facts.costPerPortion)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" />
              {f.minutes(recipe.prepMinutes)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Flame className="size-3.5" />~{facts.kcalPerPortion} kcal
            </span>
            <span>{f.difficulty(recipe.difficulty)}</span>
            <SeasonBadge recipe={recipe} />
          </div>
        </div>
      </Link>
    </div>
  );
}
