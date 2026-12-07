import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { euroEn, euroRoundEn, PRICE_DISCLAIMER_EN } from "@/lib/i18n/en/format-en";
import type { MenuPageGroup } from "@/lib/seo/menu-pages";
import { MENU_GROUP_LABELS_EN, MENU_PAGES_EN, sourceOf } from "@/lib/seo/menu-pages-en";
import { menuPagePlan } from "@/lib/seo/menu-plan";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cheap weekly meal plans: by budget, diet and kitchen",
  description:
    "Ready-made budget meal plans for a week: €20, €25, €30, for 1 to 4 people, vegetarian, vegan, no oven or microwave only. With shopping lists.",
  alternates: { canonical: "/en/meal-plans", languages: { fr: "/menus", en: "/en/meal-plans", "x-default": "/menus" } },
  openGraph: { locale: "en_GB" },
};

const GROUP_ORDER: MenuPageGroup[] = ["budget", "foyer", "regime", "cuisine", "style"];

export default function MealPlansIndexEn() {
  return (
    <div className="container-page py-10 sm:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Cheap weekly meal plans",
          itemListElement: MENU_PAGES_EN.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(`/en/meal-plans/${p.slug}`),
            name: p.h1,
          })),
        }}
      />

      <header className="max-w-3xl space-y-5">
        <h1 className="text-4xl font-semibold sm:text-5xl">Cheap weekly meal plans</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">
          Complete 7-day meal plans calculated by the MealBudget planner: each one stays within its budget and comes with a
          shopping list by aisle and its recipes. Pick the one that suits you, or create your own in 2 minutes.
        </p>
        <Button asChild size="lg">
          <Link href="/onboarding">
            Create my own plan
            <ArrowRight />
          </Link>
        </Button>
      </header>

      {GROUP_ORDER.map((group) => {
        const pages = MENU_PAGES_EN.filter((p) => sourceOf(p).group === group);
        return (
          <section key={group} className="mt-12" aria-labelledby={`group-${group}`}>
            <h2 id={`group-${group}`} className="mb-4 text-2xl font-semibold">
              {MENU_GROUP_LABELS_EN[group]}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pages.map((p) => {
                const source = sourceOf(p);
                const plan = menuPagePlan(source);
                return (
                  <li key={p.slug}>
                    <Link
                      href={`/en/meal-plans/${p.slug}`}
                      className="group flex h-full flex-col gap-2 rounded-2xl bg-card p-5 ring-[1.5px] ring-ink transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <span className="font-medium leading-snug group-hover:text-brand-500">{p.h1}</span>
                      {plan && (
                        <span className="tabular text-sm text-muted-foreground">
                          Shopping: {euroEn(plan.total)} for a {euroRoundEn(source.input.budget)} budget · {plan.meals.length} meals
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <p className="mt-12 max-w-3xl text-xs text-muted-foreground">{PRICE_DISCLAIMER_EN}</p>
    </div>
  );
}
