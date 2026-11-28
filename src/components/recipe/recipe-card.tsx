import { Clock, Euro, Flame } from "lucide-react";
import Link from "next/link";
import { DIFFICULTY_LABELS, recipeFacts } from "@/lib/catalog";
import type { Recipe } from "@/lib/domain/types";
import { euro, formatMinutes } from "@/lib/format";
import { FavoriteButton } from "./favorite-button";
import { RecipeVisual } from "./recipe-visual";

/** Carte de recette (catalogue, mode étudiant, pages SEO). */
export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const facts = recipeFacts(recipe);
  return (
    <div className="relative">
      <FavoriteButton recipeId={recipe.id} recipeName={recipe.name} className="absolute top-5 right-5 z-10" />
    <Link
      href={`/recettes/${recipe.slug}`}
      className="group flex h-full flex-col gap-3 rounded-2xl bg-card p-3 ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <RecipeVisual recipe={recipe} />
      <div className="space-y-1.5 px-1 pb-1">
        <h3 className="leading-snug font-medium group-hover:text-brand-500">{recipe.name}</h3>
        <p className="line-clamp-2 text-xs text-muted-foreground">{recipe.description}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            <Euro className="size-3.5" />≈ {euro(facts.costPerPortion)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" />
            {formatMinutes(recipe.prepMinutes)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Flame className="size-3.5" />~{facts.kcalPerPortion} kcal
          </span>
          <span>{DIFFICULTY_LABELS[recipe.difficulty]}</span>
        </div>
      </div>
    </Link>
    </div>
  );
}
