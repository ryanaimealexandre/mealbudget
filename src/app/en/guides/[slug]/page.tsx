import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MenuTableEn } from "@/components/en/menu-blocks-en";
import { RecipeCardEn } from "@/components/en/recipe-card-en";
import { Faq } from "@/components/marketing/faq";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { buildShoppingList, generatePlan } from "@/lib/engine";
import { guideRecipes } from "@/lib/seo/guides";
import { getGuideEn, GUIDES_EN, guideSourceOf } from "@/lib/seo/guides-en";
import { MENU_PAGES_EN } from "@/lib/seo/menu-pages-en";
import { absoluteUrl } from "@/lib/site";

export function generateStaticParams() {
  return GUIDES_EN.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/en/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideEn(slug);
  if (!guide) return {};
  return {
    title: guide.metaTitle,
    description: guide.metaDescription,
    alternates: {
      canonical: `/en/guides/${guide.slug}`,
      languages: { fr: `/guides/${guide.frSlug}`, en: `/en/guides/${guide.slug}`, "x-default": `/guides/${guide.frSlug}` },
    },
    openGraph: { title: guide.metaTitle, description: guide.metaDescription, type: "article", locale: "en_GB" },
  };
}

export default function GuidePageEn({ params }: PageProps<"/en/guides/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page py-14"><Skeleton className="h-[480px] rounded-2xl" /></div>}>
      <GuideContentEn params={params} />
    </Suspense>
  );
}

async function GuideContentEn({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuideEn(slug);
  if (!guide) notFound();
  const source = guideSourceOf(guide);
  const recipes = guideRecipes(source);
  const example = source.example ? generatePlan(source.example.input, { seed: source.example.seed }) : null;

  return (
    <article className="container-page py-10 sm:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.title,
          description: guide.metaDescription,
          inLanguage: "en",
          mainEntityOfPage: absoluteUrl(`/en/guides/${guide.slug}`),
          publisher: { "@type": "Organization", name: "MealBudget" },
        }}
      />

      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>
          <Link href="/en" className="hover:text-foreground">
            Home
          </Link>{" "}
          /{" "}
          <Link href="/en/guides" className="hover:text-foreground">
            Guides
          </Link>{" "}
          / <span>{guide.navLabel}</span>
        </span>
        <Link href={`/guides/${guide.frSlug}`} hrefLang="fr" lang="fr" className="hover:text-foreground">
          Version française
        </Link>
      </nav>

      <header className="max-w-3xl space-y-5">
        <h1 className="text-4xl font-semibold sm:text-5xl">{guide.title}</h1>
        {guide.intro.map((p) => (
          <p key={p.slice(0, 24)} className="text-lg leading-relaxed text-muted-foreground">
            {p}
          </p>
        ))}
        <Button asChild size="lg">
          <Link href="/onboarding">
            Plan my week for free
            <ArrowRight />
          </Link>
        </Button>
      </header>

      <section className="mt-14" aria-labelledby="tips">
        <h2 id="tips" className="text-2xl font-semibold">
          Our tips
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guide.tips.map((t) => (
            <div key={t.title} className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
              <h3 className="font-semibold">{t.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      {source.example && example?.ok && (
        <section className="mt-14" aria-labelledby="example">
          <h2 id="example" className="mb-6 text-2xl font-semibold">
            Sample meal plan
          </h2>
          <MenuTableEn
            meals={example.meals}
            slots={source.example.input.slots}
            total={example.summary.shoppingTotal}
            budget={source.example.input.budget}
            itemsToBuy={buildShoppingList(example.meals, source.example.input).items.length}
            caption={guide.exampleCaption ?? ""}
          />
        </section>
      )}

      {recipes.length > 0 && (
        <section className="mt-14" aria-labelledby="recipes">
          <h2 id="recipes" className="mb-6 text-2xl font-semibold">
            {guide.recipesTitle ?? "Recipes"}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {recipes.map((r) => (
              <RecipeCardEn key={r.id} recipe={r} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-14 max-w-3xl" aria-labelledby="faq">
        <h2 id="faq" className="mb-6 text-2xl font-semibold">
          Frequently asked questions
        </h2>
        <Faq items={guide.faq} />
      </section>

      <aside className="mt-14 rounded-3xl bg-secondary p-8 text-center">
        <p className="text-2xl font-semibold text-secondary-foreground">Your own plan in 2 minutes</p>
        <Button asChild size="lg" className="mt-5">
          <Link href="/onboarding">Plan my week for free</Link>
        </Button>
      </aside>

      <nav aria-label="Meal plans" className="mt-14">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Ready-made meal plans with shopping lists</h2>
        <ul className="flex flex-wrap gap-2">
          {MENU_PAGES_EN.slice(0, 8).map((p) => (
            <li key={p.slug}>
              <Link href={`/en/meal-plans/${p.slug}`} className="inline-block rounded-full bg-card px-4 py-2 text-sm ring-[1.5px] ring-ink hover:bg-muted">
                {p.navLabel}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label="Other guides" className="mt-10">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Other guides</h2>
        <ul className="flex flex-wrap gap-2">
          {GUIDES_EN.filter((g) => g.slug !== guide.slug).map((g) => (
            <li key={g.slug}>
              <Link href={`/en/guides/${g.slug}`} className="inline-block rounded-full bg-card px-4 py-2 text-sm ring-[1.5px] ring-ink hover:bg-muted">
                {g.navLabel}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
