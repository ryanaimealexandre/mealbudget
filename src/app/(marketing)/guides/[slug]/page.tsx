import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExampleMenu } from "@/components/marketing/example-menu";
import { Faq } from "@/components/marketing/faq";
import { RecipeCard } from "@/components/recipe/recipe-card";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getGuide, GUIDES, guideRecipes } from "@/lib/seo/guides";
import { enGuideForFrSlug } from "@/lib/seo/guides-en";
import { MENU_PAGES } from "@/lib/seo/menu-pages";
import { absoluteUrl } from "@/lib/site";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  const en = enGuideForFrSlug(guide.slug);
  return {
    title: guide.metaTitle,
    description: guide.metaDescription,
    alternates: {
      canonical: `/guides/${guide.slug}`,
      languages: en
        ? { fr: `/guides/${guide.slug}`, en: `/en/guides/${en.slug}`, "x-default": `/guides/${guide.slug}` }
        : undefined,
    },
    openGraph: { title: guide.metaTitle, description: guide.metaDescription, type: "article" },
  };
}

export default function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page py-14"><Skeleton className="h-[480px] rounded-2xl" /></div>}>
      <GuideContent params={params} />
    </Suspense>
  );
}

async function GuideContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  const recipes = guideRecipes(guide);

  return (
    <article className="container-page py-10 sm:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.title,
          description: guide.metaDescription,
          inLanguage: "fr-FR",
          mainEntityOfPage: absoluteUrl(`/guides/${guide.slug}`),
          publisher: { "@type": "Organization", name: "MealBudget" },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Accueil", item: absoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: guide.navLabel, item: absoluteUrl(`/guides/${guide.slug}`) },
          ],
        }}
      />

      <nav aria-label="Fil d'Ariane" className="mb-6 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Accueil
        </Link>{" "}
        / <span>{guide.navLabel}</span>
      </nav>

      <header className="max-w-3xl space-y-5">
        <h1 className="text-4xl font-semibold sm:text-5xl">{guide.title}</h1>
        {guide.intro.map((p) => (
          <p key={p.slice(0, 20)} className="text-lg leading-relaxed text-muted-foreground">
            {p}
          </p>
        ))}
        <Button asChild size="lg">
          <Link href="/onboarding">
            Générer mon menu gratuitement
            <ArrowRight />
          </Link>
        </Button>
      </header>

      <section className="mt-14" aria-labelledby="conseils">
        <h2 id="conseils" className="text-2xl font-semibold">
          Nos conseils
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

      {guide.example && (
        <section className="mt-14" aria-labelledby="exemple">
          <h2 id="exemple" className="mb-6 text-2xl font-semibold">
            Exemple de menu
          </h2>
          <ExampleMenu input={guide.example.input} seed={guide.example.seed} caption={guide.example.caption} />
        </section>
      )}

      {recipes.length > 0 && (
        <section className="mt-14" aria-labelledby="recettes">
          <h2 id="recettes" className="mb-6 text-2xl font-semibold">
            {guide.recipesTitle}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {recipes.map((r) => (
              <RecipeCard key={r.id} recipe={r} locale="fr" />
            ))}
          </div>
        </section>
      )}

      <section className="mt-14 max-w-3xl" aria-labelledby="faq">
        <h2 id="faq" className="mb-6 text-2xl font-semibold">
          Questions fréquentes
        </h2>
        <Faq items={guide.faq} />
      </section>

      <aside className="mt-14 rounded-3xl bg-secondary p-8 text-center">
        <p className="text-2xl font-semibold text-secondary-foreground">Ton menu personnalisé en 2 minutes</p>
        <Button asChild size="lg" className="mt-5">
          <Link href="/onboarding">Créer mon menu gratuitement</Link>
        </Button>
      </aside>

      <nav aria-label="Menus types" className="mt-14">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Menus types avec liste de courses</h2>
        <ul className="flex flex-wrap gap-2">
          {MENU_PAGES.filter((p) => p.group === "budget" || p.group === "foyer").slice(0, 8).map((p) => (
            <li key={p.slug}>
              <Link href={`/menus/${p.slug}`} className="inline-block rounded-full bg-card px-4 py-2 text-sm ring-[1.5px] ring-ink hover:bg-muted">
                Menu {p.navLabel}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/menus" className="inline-block rounded-full px-4 py-2 text-sm font-medium text-brand-500 hover:underline">
              Tous les menus →
            </Link>
          </li>
        </ul>
      </nav>

      <nav aria-label="Autres guides" className="mt-10">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Autres guides</h2>
        <ul className="flex flex-wrap gap-2">
          {GUIDES.filter((g) => g.slug !== guide.slug).map((g) => (
            <li key={g.slug}>
              <Link href={`/guides/${g.slug}`} className="inline-block rounded-full bg-card px-4 py-2 text-sm ring-[1.5px] ring-ink hover:bg-muted">
                {g.navLabel}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
