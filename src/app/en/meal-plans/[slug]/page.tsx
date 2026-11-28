import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MenuTableEn, ShoppingListEn } from "@/components/en/menu-blocks-en";
import { RecipeCardEn } from "@/components/en/recipe-card-en";
import { Faq } from "@/components/marketing/faq";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { GeneratorInput } from "@/lib/domain/types";
import { DIET_LABELS_EN, EQUIPMENT_LABELS_EN, SLOT_LABELS_EN } from "@/lib/i18n/en/catalog-en";
import { euroEn, euroRoundEn, recipeEn } from "@/lib/i18n/en/format-en";
import { getMenuPageEn, MENU_PAGES_EN, relatedMenuPagesEn, sourceOf } from "@/lib/seo/menu-pages-en";
import { menuPagePlan } from "@/lib/seo/menu-plan";
import { absoluteUrl } from "@/lib/site";

export function generateStaticParams() {
  return MENU_PAGES_EN.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/en/meal-plans/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = getMenuPageEn(slug);
  if (!page) return {};
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    alternates: {
      canonical: `/en/meal-plans/${page.slug}`,
      languages: { fr: `/menus/${page.frSlug}`, en: `/en/meal-plans/${page.slug}`, "x-default": `/menus/${page.frSlug}` },
    },
    openGraph: { title: page.metaTitle, description: page.metaDescription, type: "article", locale: "en_GB" },
  };
}

export default function MealPlanPageEn({ params }: PageProps<"/en/meal-plans/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page py-14"><Skeleton className="h-[480px] rounded-2xl" /></div>}>
      <MealPlanContent params={params} />
    </Suspense>
  );
}

function describeInputEn(input: GeneratorInput): string {
  const people = `${input.people} ${input.people > 1 ? "people" : "person"}`;
  const slots = input.slots.map((s) => SLOT_LABELS_EN[s].toLowerCase()).join(", ");
  const equipment =
    input.equipment.length === 0 ? "no cooking equipment" : input.equipment.map((e) => EQUIPMENT_LABELS_EN[e].toLowerCase()).join(" + ");
  const diet = input.diet !== "omnivore" ? `, ${DIET_LABELS_EN[input.diet].toLowerCase()}` : "";
  return `${people}, ${slots}, ${equipment}, ${input.maxPrepMinutes} min max per meal${diet}`;
}

async function MealPlanContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getMenuPageEn(slug);
  if (!page) notFound();
  const source = sourceOf(page);
  const plan = menuPagePlan(source);
  if (!plan) notFound();
  const { input } = source;
  const related = relatedMenuPagesEn(page);

  const faq = [
    {
      q: "How much does this meal plan cost?",
      a: `With our indicative prices, the shopping list for this plan comes to ${euroEn(plan.total)} for the week (target budget: ${euroRoundEn(input.budget)}), or about ${euroEn(plan.perPersonPerDay)} per person per day. The total counts whole packs: leftovers are used the following week.`,
    },
    {
      q: "Are these the prices in my supermarket?",
      a: "No: they are indicative estimates (an order of magnitude for French discount supermarkets), not in-store price checks. In the app you can edit every price to match your shop, and the total is recalculated.",
    },
    {
      q: "Can I adapt this plan?",
      a: "Yes. Create your own plan for free: enter your budget, equipment, allergies and what you already have at home, then swap any meal for a cheaper, quicker or simpler option. The app is in French, with a one-click automatic English translation.",
    },
    {
      q: input.people > 1 ? "Are the quantities calculated for the whole household?" : "What if there are several of us?",
      a:
        input.people > 1
          ? `Yes: every meal is planned for ${input.people} people and the shopping list matches the household's total quantities.`
          : "The planner calculates portions and the shopping list for 1 to 8 people: just enter the number of people.",
    },
  ];

  const facts = [
    { label: "Shopping list", value: euroEn(plan.total), hint: `budget ${euroRoundEn(input.budget)}` },
    { label: "Per person per day", value: euroEn(plan.perPersonPerDay) },
    { label: "Per portion", value: euroEn(plan.perPortion) },
    { label: "Meals", value: String(plan.meals.length), hint: `${plan.recipes.length} different recipes` },
  ];

  return (
    <article className="container-page py-10 sm:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/en") },
            { "@type": "ListItem", position: 2, name: "Meal plans", item: absoluteUrl("/en/meal-plans") },
            { "@type": "ListItem", position: 3, name: page.navLabel, item: absoluteUrl(`/en/meal-plans/${page.slug}`) },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: page.h1,
          itemListElement: plan.recipes.map((r, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(`/en/recipes/${recipeEn(r).slug}`),
            name: recipeEn(r).name,
          })),
        }}
      />

      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>
          <Link href="/en" className="hover:text-foreground">
            Home
          </Link>{" "}
          /{" "}
          <Link href="/en/meal-plans" className="hover:text-foreground">
            Meal plans
          </Link>{" "}
          / <span>{page.navLabel}</span>
        </span>
        <Link href={`/menus/${page.frSlug}`} hrefLang="fr" lang="fr" className="hover:text-foreground">
          Version française
        </Link>
      </nav>

      <header className="max-w-3xl space-y-5">
        <h1 className="text-4xl font-semibold sm:text-5xl">{page.h1}</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">{page.angle}</p>
        <p className="text-sm text-muted-foreground">Plan settings: {describeInputEn(input)}.</p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/onboarding">
              Create my own plan
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="#shopping-list">See the shopping list</a>
          </Button>
        </div>
      </header>

      <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {facts.map((f) => (
          <div key={f.label} className="rounded-2xl bg-card p-4 ring-1 ring-border">
            <dt className="text-xs text-muted-foreground">{f.label}</dt>
            <dd className="tabular mt-1 text-2xl font-semibold">{f.value}</dd>
            {f.hint && <dd className="text-xs text-muted-foreground">{f.hint}</dd>}
          </div>
        ))}
      </dl>

      <section className="mt-14" aria-labelledby="plan">
        <h2 id="plan" className="mb-6 text-2xl font-semibold">
          The plan, day by day
        </h2>
        <MenuTableEn
          meals={plan.meals}
          slots={input.slots}
          total={plan.total}
          budget={input.budget}
          itemsToBuy={plan.list.items.length}
          caption={`Plan calculated by the MealBudget planner (${describeInputEn(input)}).`}
        />
      </section>

      <section className="mt-14" aria-labelledby="shopping-list">
        <h2 id="shopping-list" className="mb-6 text-2xl font-semibold">
          The shopping list
        </h2>
        <ShoppingListEn list={plan.list} total={plan.total} />
      </section>

      <section className="mt-14" aria-labelledby="recipes">
        <h2 id="recipes" className="mb-6 text-2xl font-semibold">
          The {plan.recipes.length} recipes in this plan
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {plan.recipes.map((r) => (
            <RecipeCardEn key={r.id} recipe={r} />
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="tips">
        <h2 id="tips" className="text-2xl font-semibold">
          Our tips
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {page.tips.map((t) => (
            <div key={t.title} className="rounded-2xl bg-card p-5 ring-1 ring-border">
              <h3 className="font-semibold">{t.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14 max-w-3xl" aria-labelledby="faq">
        <h2 id="faq" className="mb-6 text-2xl font-semibold">
          Frequently asked questions
        </h2>
        <Faq items={faq} />
      </section>

      <aside className="mt-14 rounded-3xl bg-secondary p-8 text-center">
        <p className="text-2xl font-semibold text-secondary-foreground">Your own plan, matched to your budget, in 2 minutes</p>
        <p className="mt-2 text-sm text-secondary-foreground/80">
          Free, no account needed. The app is in French, with a one-click English translation.
        </p>
        <Button asChild size="lg" className="mt-5">
          <Link href="/onboarding">Plan my week for free</Link>
        </Button>
      </aside>

      <nav aria-label="Other meal plans" className="mt-14">
        <h2 className="mb-3 text-lg font-semibold">Other meal plans</h2>
        <ul className="flex flex-wrap gap-2">
          {related.map((p) => (
            <li key={p.slug}>
              <Link href={`/en/meal-plans/${p.slug}`} className="inline-block rounded-full bg-card px-4 py-2 text-sm ring-1 ring-border hover:bg-muted">
                {p.navLabel}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/en/meal-plans" className="inline-block rounded-full px-4 py-2 text-sm font-medium text-brand-500 hover:underline">
              All meal plans →
            </Link>
          </li>
        </ul>
      </nav>
    </article>
  );
}
