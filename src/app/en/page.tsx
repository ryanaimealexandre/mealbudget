import { ArrowRight, Languages, ListChecks, PiggyBank, ShoppingBasket, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { MenuTableEn } from "@/components/en/menu-blocks-en";
import { Faq } from "@/components/marketing/faq";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { euroEn } from "@/lib/i18n/en/format-en";
import { getMenuPage } from "@/lib/seo/menu-pages";
import { MENU_PAGES_EN } from "@/lib/seo/menu-pages-en";
import { menuPagePlan } from "@/lib/seo/menu-plan";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "MealBudget: cheap weekly meal plans & shopping lists in France" },
  description:
    "Eat for a week on €25. MealBudget builds a 7-day meal plan around your budget, kitchen and diet, with simple recipes and a shopping list. Free.",
  alternates: { canonical: "/en", languages: { fr: "/", en: "/en", "x-default": "/" } },
  openGraph: {
    title: "MealBudget: eat for a week on €25",
    description: "Budget weekly meal plans, simple recipes and an automatic shopping list.",
    locale: "en_GB",
    type: "website",
  },
};

const FEATURED = [
  "meal-plan-20-euros-a-week-lunch-and-dinner",
  "meal-plan-25-euros-a-week-1-person",
  "meal-plan-35-euros-a-week-2-people",
  "family-meal-plan-60-euros-a-week-4-people",
  "cheap-vegetarian-meal-plan-week",
  "microwave-only-meal-plan",
];

const FAQ_EN = [
  {
    q: "Who is MealBudget for?",
    a: "Anyone who wants to eat well on a small budget: students, young workers, couples and families. Prices are estimated for French discount supermarkets, so it's best suited to people living in France or elsewhere in the eurozone.",
  },
  {
    q: "Is the app available in English?",
    a: "The planner itself is in French. Click “English” at the top of the app to translate it automatically. The meal plans and recipes on these pages are written in English.",
  },
  {
    q: "Are the prices real?",
    a: "They are indicative estimates (an order of magnitude for discount supermarkets), not in-store price checks. You can edit any price in your shopping list so it matches your shop, and totals are recalculated.",
  },
  {
    q: "Is it free?",
    a: "Yes: the free plan gives you one generated meal plan per week. Premium (€3.99/month) unlocks unlimited plans and meal swaps.",
  },
];

export default function EnglishHomePage() {
  const ref = getMenuPage("menu-25-euros-semaine-1-personne")!;
  const plan = menuPagePlan(ref);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "MealBudget",
          url: absoluteUrl("/en"),
          inLanguage: "en",
          applicationCategory: "LifestyleApplication",
          operatingSystem: "Web",
          offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
          description: "Budget weekly meal plans, simple recipes and an automatic shopping list.",
        }}
      />

      <section className="container-page py-14 sm:py-20">
        <div className="max-w-3xl space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-sm ring-1 ring-border">
            <PiggyBank className="size-4 text-brand-500" /> Meal planner for small budgets
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
            Eat for a whole week on <span className="text-brand-500">€25</span>.
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Tell MealBudget your budget, your kitchen and what you like: it builds your 7-day meal plan, the recipes and the
            shopping list, reusing the same ingredients so nothing goes to waste.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/onboarding">
                Plan my week for free
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/en/meal-plans">Browse meal plans</Link>
            </Button>
          </div>
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <Languages className="mt-0.5 size-4 shrink-0" />
            The planner app is in French: click “English” at the top of the app for an automatic translation.
          </p>
        </div>
      </section>

      <section className="border-y border-border/70 bg-card/50 py-14">
        <div className="container-page grid gap-6 sm:grid-cols-3">
          {[
            { icon: Sparkles, title: "1. Set your constraints", body: "Budget, number of people, meals per day, kitchen equipment, cooking time, diet and allergies." },
            { icon: ListChecks, title: "2. Get your week", body: "A 7-day plan with simple recipes, calculated so the total stays within your budget." },
            { icon: ShoppingBasket, title: "3. Shop with your list", body: "A shopping list grouped by aisle, with whole packs and indicative prices you can edit." },
          ].map((s) => (
            <div key={s.title} className="rounded-2xl bg-card p-5 ring-1 ring-border">
              <s.icon className="size-5 text-brand-500" />
              <h2 className="mt-3 font-semibold">{s.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {plan && (
        <section className="container-page py-14" aria-labelledby="example">
          <h2 id="example" className="text-3xl font-semibold">
            An example week for {euroEn(ref.input.budget)}
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">Every dish links to its recipe: ingredients, quantities and steps.</p>
          <div className="mt-8">
            <MenuTableEn
              meals={plan.meals}
              slots={ref.input.slots}
              total={plan.total}
              budget={ref.input.budget}
              itemsToBuy={plan.list.items.length}
              caption="Generated for 1 person, 3 meals a day, hob + microwave."
            />
          </div>
        </section>
      )}

      <section className="container-page pb-14" aria-labelledby="plans">
        <h2 id="plans" className="text-3xl font-semibold">
          Ready-made meal plans
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED.map((slug) => {
            const p = MENU_PAGES_EN.find((m) => m.slug === slug)!;
            return (
              <li key={slug}>
                <Link
                  href={`/en/meal-plans/${slug}`}
                  className="flex h-full flex-col rounded-2xl bg-card p-5 ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="font-medium">{p.h1}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/en/meal-plans" className="mt-4 inline-block text-sm font-medium text-brand-500 hover:underline">
          All meal plans →
        </Link>
      </section>

      <section className="container-page max-w-3xl pb-14" aria-labelledby="faq">
        <h2 id="faq" className="mb-6 text-3xl font-semibold">
          Frequently asked questions
        </h2>
        <Faq items={FAQ_EN} />
      </section>

      <section className="container-page pb-20">
        <div className="rounded-3xl bg-secondary p-8 text-center">
          <p className="text-2xl font-semibold text-secondary-foreground">Your week of meals, sorted in 2 minutes.</p>
          <Button asChild size="lg" className="mt-5">
            <Link href="/onboarding">Plan my week for free</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
