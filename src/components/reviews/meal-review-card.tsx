"use client";

import { ThumbsDown, ThumbsUp, X } from "lucide-react";
import { useMemo } from "react";
import { toast } from "sonner";
import { RecipeVisual } from "@/components/recipe/recipe-visual";
import { useAccount } from "@/lib/account/account-provider";
import { useUpdateProfile } from "@/lib/actions/use-update-profile";
import { findRecipe } from "@/lib/catalog";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { mealKey, mealsToReview } from "@/lib/meal-reviews";
import { type MealReview, useAppStore, useHydrated } from "@/lib/store/app-store";
import { pushFavoritesDebounced } from "@/lib/sync/cloud";

/**
 * « Tu as cuisiné X hier ? » : un avis en un geste qui nourrit les favoris (👍)
 * et les plats refusés (👎). Le générateur en tient compte pour les menus suivants.
 */
export function MealReviewCard() {
  const hydrated = useHydrated();
  const plans = useAppStore((s) => s.plans);
  const reviews = useAppStore((s) => s.mealReviews);
  const pending = useMemo(() => (hydrated ? mealsToReview(plans, reviews) : []), [hydrated, plans, reviews]);
  const t = useT();
  const f = useFmt();
  const { user } = useAccount();
  const updateProfile = useUpdateProfile();

  const first = pending.find(({ meal }) => findRecipe(meal.recipeId));
  if (!first) return null;
  const recipe = findRecipe(first.meal.recipeId)!;
  const key = mealKey(first.plan.id, first.meal);

  const answer = (review: MealReview) => {
    const store = useAppStore.getState();
    store.reviewMeal(key, review);
    if (review === "up") {
      if (!store.favorites.includes(recipe.id)) {
        store.toggleFavorite(recipe.id);
        if (user) pushFavoritesDebounced();
      }
      if (store.profile.dislikedRecipes?.includes(recipe.id)) {
        updateProfile((p) => ({ ...p, dislikedRecipes: (p.dislikedRecipes ?? []).filter((id) => id !== recipe.id) }));
      }
      toast.success(t("Ajouté à tes favoris : on te le proposera plus souvent."), { duration: 2500 });
    } else if (review === "down") {
      updateProfile((p) => {
        const list = p.dislikedRecipes ?? [];
        return list.includes(recipe.id) ? p : { ...p, dislikedRecipes: [recipe.id, ...list].slice(0, 300) };
      });
      if (store.favorites.includes(recipe.id)) {
        store.toggleFavorite(recipe.id);
        if (user) pushFavoritesDebounced();
      }
      toast.success(t("Noté : on ne te proposera plus ce plat."), { duration: 2500 });
    }
  };

  return (
    <section className="mb-4 flex flex-wrap items-center gap-3 rounded-[1.75rem] bg-card p-4 ring-[1.5px] ring-ink" aria-labelledby="meal-review">
      <RecipeVisual recipe={recipe} size="sm" className="shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
          {t("Hier · {slot}", { slot: f.slot(first.meal.slot) })}
        </p>
        <h2 id="meal-review" className="font-heading text-lg font-bold">
          {t("Tu as aimé « {name} » ?", { name: f.recipeName(recipe) })}
        </h2>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => answer("up")}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-basil/15 px-4 text-sm font-semibold ring-[1.5px] ring-ink hover:bg-basil/30"
        >
          <ThumbsUp className="size-4" aria-hidden="true" />
          {t("J'ai aimé")}
        </button>
        <button
          type="button"
          onClick={() => answer("down")}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-card px-4 text-sm font-semibold ring-[1.5px] ring-ink hover:bg-secondary"
        >
          <ThumbsDown className="size-4" aria-hidden="true" />
          {t("Pas pour moi")}
        </button>
        <button
          type="button"
          onClick={() => answer("skip")}
          aria-label={t("Je ne l'ai pas cuisiné")}
          title={t("Je ne l'ai pas cuisiné")}
          className="inline-flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
