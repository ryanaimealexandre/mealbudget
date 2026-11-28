import type { Metadata } from "next";
import { RecipeCardEn } from "@/components/en/recipe-card-en";
import { RECIPES, recipeFacts } from "@/lib/catalog";
import { PRICE_DISCLAIMER_EN } from "@/lib/i18n/en/format-en";

export const metadata: Metadata = {
  title: "Cheap, easy recipes for students and small budgets",
  description:
    "66 simple budget recipes with cost per portion: breakfasts, pasta, curries, soups, no-cook lunches and microwave meals.",
  alternates: { canonical: "/en/recipes", languages: { fr: "/recettes", en: "/en/recipes", "x-default": "/recettes" } },
  openGraph: { locale: "en_GB" },
};

export default function RecipesIndexEn() {
  const withFacts = RECIPES.map((r) => ({ r, cost: recipeFacts(r).costPerPortion })).sort((a, b) => a.cost - b.cost);
  const breakfasts = withFacts.filter(({ r }) => r.kind === "petit-dejeuner");
  const mains = withFacts.filter(({ r }) => r.kind === "plat");

  return (
    <div className="container-page py-10 sm:py-14">
      <header className="max-w-3xl space-y-4">
        <h1 className="text-4xl font-semibold sm:text-5xl">Cheap, easy recipes</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">
          {RECIPES.length} simple recipes for small budgets, sorted from cheapest to most expensive. Costs are calculated from
          the ingredients, per portion.
        </p>
      </header>

      <section className="mt-10" aria-labelledby="mains">
        <h2 id="mains" className="mb-4 text-2xl font-semibold">
          Main dishes
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {mains.map(({ r }) => (
            <RecipeCardEn key={r.id} recipe={r} />
          ))}
        </div>
      </section>

      <section className="mt-12" aria-labelledby="breakfasts">
        <h2 id="breakfasts" className="mb-4 text-2xl font-semibold">
          Breakfasts
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {breakfasts.map(({ r }) => (
            <RecipeCardEn key={r.id} recipe={r} />
          ))}
        </div>
      </section>

      <p className="mt-12 max-w-3xl text-xs text-muted-foreground">{PRICE_DISCLAIMER_EN}</p>
    </div>
  );
}
