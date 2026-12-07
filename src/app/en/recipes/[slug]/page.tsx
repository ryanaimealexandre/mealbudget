import { ArrowLeft, ChefHat, Clock, Euro, Flame, Lightbulb, Snowflake, Utensils } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RecipeCardEn } from "@/components/en/recipe-card-en";
import { RecipeVisual } from "@/components/recipe/recipe-visual";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getIngredient, RECIPES, recipeFacts } from "@/lib/catalog";
import { ALLERGEN_LABELS_EN, DIET_LABELS_EN, DIFFICULTY_LABELS_EN, EQUIPMENT_LABELS_EN, RECIPES_EN } from "@/lib/i18n/en/catalog-en";
import {
  euroEn,
  findRecipeByEnSlug,
  formatMinutesEn,
  formatQtyEn,
  ingredientNameEn,
  PRICE_DISCLAIMER_EN,
  recipeEn,
} from "@/lib/i18n/en/format-en";
import { enPageForFrSlug } from "@/lib/seo/menu-pages-en";
import { menuPagesWithRecipe } from "@/lib/seo/menu-plan";
import { recipeCost } from "@/lib/recipe-cost";
import { absoluteUrl } from "@/lib/site";

export function generateStaticParams() {
  return RECIPES.filter((r) => RECIPES_EN[r.id]).map((r) => ({ slug: RECIPES_EN[r.id].slug }));
}

export async function generateMetadata({ params }: PageProps<"/en/recipes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const recipe = findRecipeByEnSlug(slug);
  if (!recipe) return {};
  const en = recipeEn(recipe);
  const facts = recipeFacts(recipe);
  const description = `${en.description} About ${euroEn(facts.costPerPortion)} per portion, ready in ${formatMinutesEn(recipe.prepMinutes)}.`;
  return {
    title: `${en.name}: cheap, easy recipe`,
    description,
    alternates: {
      canonical: `/en/recipes/${en.slug}`,
      languages: { fr: `/recettes/${recipe.slug}`, en: `/en/recipes/${en.slug}`, "x-default": `/recettes/${recipe.slug}` },
    },
    openGraph: { title: en.name, description, type: "article", locale: "en_GB" },
  };
}

export default function RecipePageEn({ params }: PageProps<"/en/recipes/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page py-8"><Skeleton className="h-[480px] rounded-2xl" /></div>}>
      <RecipeContentEn params={params} />
    </Suspense>
  );
}

async function RecipeContentEn({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const recipe = findRecipeByEnSlug(slug);
  if (!recipe) notFound();
  const en = recipeEn(recipe);
  const facts = recipeFacts(recipe);
  const ingredients = recipe.ingredients.map((ri) => {
    const ing = getIngredient(ri.id);
    return { id: ri.id, qty: formatQtyEn(ri.qty, ing), name: ingredientNameEn(ri.id), optional: Boolean(ri.optional) };
  });
  const cost = recipeCost(recipe, 1);
  const similar = RECIPES.filter((r) => r.kind === recipe.kind && r.id !== recipe.id)
    .map((r) => ({ r, shared: r.ingredients.filter((i) => recipe.ingredients.some((j) => j.id === i.id)).length }))
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 4)
    .map((x) => x.r);
  const plans = menuPagesWithRecipe(recipe.id)
    .map((p) => enPageForFrSlug(p.slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <article className="container-page py-6 sm:py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Recipe",
          name: en.name,
          description: en.description,
          inLanguage: "en",
          url: absoluteUrl(`/en/recipes/${en.slug}`),
          totalTime: `PT${recipe.prepMinutes}M`,
          recipeYield: "1 portion",
          recipeCategory: recipe.kind === "petit-dejeuner" ? "Breakfast" : "Main course",
          recipeIngredient: ingredients.map((i) => `${i.qty} ${i.name}`),
          recipeInstructions: en.steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
          nutrition: { "@type": "NutritionInformation", calories: `${facts.kcalPerPortion} calories` },
          suitableForDiet: facts.diets.includes("vegan")
            ? "https://schema.org/VeganDiet"
            : facts.diets.includes("vegetarien")
              ? "https://schema.org/VegetarianDiet"
              : undefined,
        }}
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <Link href="/en/recipes" className="inline-flex items-center gap-1.5 hover:text-foreground">
          <ArrowLeft className="size-4" />
          All recipes
        </Link>
        <Link href={`/recettes/${recipe.slug}`} hrefLang="fr" lang="fr" className="hover:text-foreground">
          Version française
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_1fr]">
        <div className="space-y-6">
          <RecipeVisual recipe={recipe} size="lg" />
          <header className="space-y-3">
            <h1 className="text-3xl font-semibold sm:text-4xl">{en.name}</h1>
            <p className="text-lg text-muted-foreground">{en.description}</p>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: Euro, label: "Per portion", value: `≈ ${euroEn(facts.costPerPortion)}` },
                { icon: Clock, label: "Total time", value: formatMinutesEn(recipe.prepMinutes) },
                { icon: ChefHat, label: "Difficulty", value: DIFFICULTY_LABELS_EN[recipe.difficulty] },
                { icon: Flame, label: "Calories", value: `~${facts.kcalPerPortion} kcal` },
              ].map((f) => (
                <div key={f.label} className="rounded-xl bg-card p-3 ring-[1.5px] ring-ink">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <f.icon className="size-3.5" />
                    {f.label}
                  </dt>
                  <dd className="tabular mt-1 font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
                <Utensils className="size-3" />
                {recipe.equipment.length === 0 ? "No cooking" : recipe.equipment.map((e) => EQUIPMENT_LABELS_EN[e]).join(" or ")}
              </span>
              {recipe.kind === "plat" && (
                <span className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
                  {recipe.cold ? "🥗 Eaten cold, easy to take away" : "🔥 Hot dish"}
                </span>
              )}
              {recipe.mealPrep && (
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
                  <Snowflake className="size-3" />
                  Meal prep: keeps 2–3 days
                </span>
              )}
              {(facts.diets.includes("vegan") || facts.diets.includes("vegetarien")) && (
                <span className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
                  {DIET_LABELS_EN[facts.diets.includes("vegan") ? "vegan" : "vegetarien"]}
                </span>
              )}
            </div>
          </header>

          <section aria-labelledby="method" className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
            <h2 id="method" className="mb-4 text-lg font-semibold">
              Method
            </h2>
            <ol className="space-y-4">
              {en.steps.map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <p className="pt-0.5 leading-relaxed">{s}</p>
                </li>
              ))}
            </ol>
            {en.tips && (
              <p className="mt-5 flex gap-2 rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
                <Lightbulb className="mt-0.5 size-4 shrink-0" />
                {en.tips}
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <section aria-labelledby="ingredients" className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
            <h2 id="ingredients" className="mb-1 text-lg font-semibold">
              Ingredients
            </h2>
            <p className="mb-4 text-xs text-muted-foreground">For 1 portion. The planner scales quantities for 1 to 8 people.</p>
            <ul className="divide-y text-sm">
              {ingredients.map((i) => (
                <li key={i.id} className="flex items-baseline justify-between gap-3 py-2">
                  <span>
                    {i.name}
                    {i.optional && <span className="ml-1 text-xs text-muted-foreground">(optional)</span>}
                    <span className="sr-only">: </span>
                  </span>
                  <span className="tabular shrink-0 text-muted-foreground">{i.qty}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-2 border-t pt-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Cost of the quantities used (1 portion)</dt>
                <dd>
                  <span className="tabular font-semibold">{euroEn(cost.prorata)}</span>
                  <span className="text-muted-foreground">: true when the rest of each pack goes into other meals.</span>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Shopping to cook only this recipe</dt>
                <dd>
                  <span className="tabular font-semibold">{euroEn(cost.basket)}</span>
                  <span className="text-muted-foreground">
                    : whole cans and bags
                    {cost.pantryUsed.length > 0 && ` (${cost.pantryUsed.map((id) => ingredientNameEn(id).toLowerCase()).join(", ")} assumed already in your cupboard)`}.
                    {" "}The planner reuses the leftovers in your other meals of the week.
                  </span>
                </dd>
              </div>
            </dl>
          </section>
          <div className="rounded-2xl bg-muted/50 p-4 text-xs leading-relaxed text-muted-foreground">
            <p>
              Allergens:{" "}
              {facts.allergens.length ? facts.allergens.map((a) => ALLERGEN_LABELS_EN[a]).join(", ") : "no major allergen identified"}. Always
              check labels: ingredients vary by brand.
            </p>
            <p className="mt-2">{PRICE_DISCLAIMER_EN}</p>
          </div>
          <div className="rounded-2xl bg-secondary p-5 text-center">
            <p className="font-semibold text-secondary-foreground">Put this recipe in a budget week plan</p>
            <Button asChild className="mt-3">
              <Link href="/onboarding">Plan my week for free</Link>
            </Button>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-12" aria-labelledby="similar">
          <h2 id="similar" className="mb-4 text-xl font-semibold">
            With the same ingredients
          </h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {similar.map((r) => (
              <RecipeCardEn key={r.id} recipe={r} />
            ))}
          </div>
        </section>
      )}

      {plans.length > 0 && (
        <nav className="mt-12" aria-labelledby="plans">
          <h2 id="plans" className="mb-4 text-xl font-semibold">
            This recipe is part of these meal plans
          </h2>
          <ul className="flex flex-wrap gap-2">
            {plans.map((p) => (
              <li key={p.slug}>
                <Link href={`/en/meal-plans/${p.slug}`} className="inline-block rounded-full bg-card px-4 py-2 text-sm ring-[1.5px] ring-ink hover:bg-muted">
                  {p.navLabel}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </article>
  );
}
