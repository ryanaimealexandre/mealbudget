import { Clock, Euro, Flame } from "lucide-react";
import Link from "next/link";
import { RecipeVisual } from "@/components/recipe/recipe-visual";
import { recipeFacts } from "@/lib/catalog";
import type { Recipe } from "@/lib/domain/types";
import { DIFFICULTY_LABELS_EN } from "@/lib/i18n/en/catalog-en";
import { euroEn, formatMinutesEn, recipeEn } from "@/lib/i18n/en/format-en";

/** English recipe card (links to the English recipe page). */
export function RecipeCardEn({ recipe }: { recipe: Recipe }) {
  const facts = recipeFacts(recipe);
  const en = recipeEn(recipe);
  return (
    <Link
      href={`/en/recipes/${en.slug}`}
      className="group flex h-full flex-col gap-3 rounded-2xl bg-card p-3 ring-[1.5px] ring-ink transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <RecipeVisual recipe={recipe} />
      <div className="space-y-1.5 px-1 pb-1">
        <h3 className="leading-snug font-medium group-hover:text-brand-500">{en.name}</h3>
        <p className="line-clamp-2 text-xs text-muted-foreground">{en.description}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            <Euro className="size-3.5" />≈ {euroEn(facts.costPerPortion)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" />
            {formatMinutesEn(recipe.prepMinutes)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Flame className="size-3.5" />~{facts.kcalPerPortion} kcal
          </span>
          <span>{DIFFICULTY_LABELS_EN[recipe.difficulty]}</span>
        </div>
      </div>
    </Link>
  );
}
