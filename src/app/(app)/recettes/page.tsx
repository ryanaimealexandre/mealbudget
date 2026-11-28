import type { Metadata } from "next";
import { T } from "@/components/i18n/t";
import { PageHeader } from "@/components/layout/app-shell";
import { RecipeExplorer } from "@/components/recipe/recipe-explorer";
import { RECIPES } from "@/lib/catalog";
import { PRICE_DISCLAIMER } from "@/lib/site";

export const metadata: Metadata = {
  title: "Recettes économiques et simples",
  description: `${RECIPES.length} recettes économiques et simples : prix estimé par portion, temps, calories, ingrédients et étapes.`,
  alternates: { canonical: "/recettes", languages: { fr: "/recettes", en: "/en/recipes", "x-default": "/recettes" } },
};

export default function RecipesPage() {
  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title="Recettes économiques"
        description="{count} recettes simples, calculées à partir de leurs ingrédients."
        params={{ count: RECIPES.length }}
      />
      <RecipeExplorer />
      <p className="mt-8 text-xs text-muted-foreground"><T>{PRICE_DISCLAIMER}</T></p>
    </div>
  );
}
