import { ArrowLeft, ChefHat, Clock, Euro, Flame, Lightbulb, Snowflake, Utensils } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FavoriteButton } from "@/components/recipe/favorite-button";
import { RecipeCard } from "@/components/recipe/recipe-card";
import { RecipeIngredients } from "@/components/recipe/recipe-ingredients";
import { RecipeVisual } from "@/components/recipe/recipe-visual";
import { JsonLd } from "@/components/seo/json-ld";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ALLERGEN_LABELS,
  DIET_LABELS,
  DIFFICULTY_LABELS,
  EQUIPMENT_LABELS,
  findRecipeBySlug,
  getIngredient,
  RECIPES,
  recipeFacts,
} from "@/lib/catalog";
import { euro, formatMinutes, formatQty } from "@/lib/format";
import { RECIPES_EN } from "@/lib/i18n/en/catalog-en";
import { menuPagesWithRecipe } from "@/lib/seo/menu-plan";
import { absoluteUrl, PRICE_DISCLAIMER } from "@/lib/site";

export function generateStaticParams() {
  return RECIPES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/recettes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const recipe = findRecipeBySlug(slug);
  if (!recipe) return {};
  const facts = recipeFacts(recipe);
  const description = `${recipe.description} Environ ${euro(facts.costPerPortion)} la portion, prêt en ${formatMinutes(recipe.prepMinutes)}.`;
  return {
    title: `${recipe.name} : recette économique`,
    description,
    alternates: {
      canonical: `/recettes/${recipe.slug}`,
      languages: RECIPES_EN[recipe.id]
        ? { fr: `/recettes/${recipe.slug}`, en: `/en/recipes/${RECIPES_EN[recipe.id].slug}`, "x-default": `/recettes/${recipe.slug}` }
        : undefined,
    },
    openGraph: { title: recipe.name, description, type: "article" },
  };
}

export default function RecipePage({ params }: PageProps<"/recettes/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page py-8"><Skeleton className="h-[480px] rounded-2xl" /></div>}>
      <RecipeContent params={params} />
    </Suspense>
  );
}

async function RecipeContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const recipe = findRecipeBySlug(slug);
  if (!recipe) notFound();
  const facts = recipeFacts(recipe);
  const similar = RECIPES.filter((r) => r.kind === recipe.kind && r.id !== recipe.id)
    .map((r) => ({ r, shared: r.ingredients.filter((i) => recipe.ingredients.some((j) => j.id === i.id)).length }))
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 4)
    .map((x) => x.r);
  const menus = menuPagesWithRecipe(recipe.id);

  return (
    <article className="container-page py-6 sm:py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Recipe",
          name: recipe.name,
          description: recipe.description,
          inLanguage: "fr-FR",
          url: absoluteUrl(`/recettes/${recipe.slug}`),
          totalTime: `PT${recipe.prepMinutes}M`,
          recipeYield: "1 portion",
          recipeCategory: recipe.kind === "petit-dejeuner" ? "Petit-déjeuner" : "Plat principal",
          recipeIngredient: recipe.ingredients.map((ri) => `${formatQty(ri.qty, getIngredient(ri.id))} ${getIngredient(ri.id).name}`),
          recipeInstructions: recipe.steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
          suitableForDiet: facts.diets.includes("vegan")
            ? "https://schema.org/VeganDiet"
            : facts.diets.includes("vegetarien")
              ? "https://schema.org/VegetarianDiet"
              : undefined,
        }}
      />

      <Link href="/recettes" className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />
        Toutes les recettes
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_1fr]">
        <div className="space-y-6">
          <RecipeVisual recipe={recipe} size="lg" />
          <header className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h1 className="text-3xl font-semibold sm:text-4xl">{recipe.name}</h1>
              <FavoriteButton recipeId={recipe.id} recipeName={recipe.name} variant="label" />
            </div>
            <p className="text-lg text-muted-foreground">{recipe.description}</p>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: Euro, label: "Par portion", value: `≈ ${euro(facts.costPerPortion)}` },
                { icon: Clock, label: "Temps total", value: formatMinutes(recipe.prepMinutes) },
                { icon: ChefHat, label: "Difficulté", value: DIFFICULTY_LABELS[recipe.difficulty] },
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
                {recipe.equipment.length === 0 ? "Sans cuisson" : recipe.equipment.map((e) => EQUIPMENT_LABELS[e]).join(" ou ")}
              </span>
              {recipe.kind === "plat" && (
                <span className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
                  {recipe.cold ? "🥗 Se mange froid, facile à emporter" : "🔥 Plat chaud"}
                </span>
              )}
              {recipe.mealPrep && (
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
                  <Snowflake className="size-3" />
                  Meal prep : se garde 2-3 jours
                </span>
              )}
              {(facts.diets.includes("vegan") || facts.diets.includes("vegetarien")) && (
                <span className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
                  {DIET_LABELS[facts.diets.includes("vegan") ? "vegan" : "vegetarien"]}
                </span>
              )}
            </div>
          </header>

          <section aria-labelledby="etapes" className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
            <h2 id="etapes" className="text-lg font-semibold">
              Préparation
            </h2>
            <ol className="mt-4 space-y-4">
              {recipe.steps.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <p className="pt-0.5 text-sm leading-relaxed">{step}</p>
                </li>
              ))}
            </ol>
            {recipe.tips && (
              <p className="mt-5 flex gap-2 rounded-xl bg-secondary/60 p-3 text-sm">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-brand-500" />
                {recipe.tips}
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Suspense fallback={<Skeleton className="h-80 rounded-2xl" />}>
            <RecipeIngredients recipe={recipe} />
          </Suspense>
          <div className="rounded-2xl bg-card p-4 text-xs text-muted-foreground ring-[1.5px] ring-ink">
            <p>
              <span className="font-medium text-foreground">Allergènes : </span>
              {facts.allergens.length ? facts.allergens.map((a) => ALLERGEN_LABELS[a]).join(", ") : "aucun allergène majeur identifié"}
              . Vérifie toujours les étiquettes : les compositions varient selon les marques.
            </p>
            <p className="mt-2">{PRICE_DISCLAIMER}</p>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-12" aria-labelledby="similaires">
          <h2 id="similaires" className="mb-4 text-xl font-semibold">
            Avec les mêmes ingrédients
          </h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {similar.map((r) => (
              <RecipeCard key={r.id} recipe={r} locale="fr" />
            ))}
          </div>
        </section>
      )}

      {menus.length > 0 && (
        <nav className="mt-12" aria-labelledby="menus-types">
          <h2 id="menus-types" className="mb-4 text-xl font-semibold">
            Cette recette fait partie de ces menus types
          </h2>
          <ul className="flex flex-wrap gap-2">
            {menus.map((p) => (
              <li key={p.slug}>
                <Link href={`/menus/${p.slug}`} className="inline-block rounded-full bg-card px-4 py-2 text-sm ring-[1.5px] ring-ink hover:bg-muted">
                  Menu {p.navLabel}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </article>
  );
}
