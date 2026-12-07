import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { euro, euroRound } from "@/lib/format";
import { MENU_GROUP_LABELS, MENU_PAGES, type MenuPageGroup } from "@/lib/seo/menu-pages";
import { menuPagePlan } from "@/lib/seo/menu-plan";
import { absoluteUrl, PRICE_DISCLAIMER } from "@/lib/site";

export const metadata: Metadata = {
  title: "Menus de la semaine pas chers : par budget, régime et équipement",
  description:
    "Des menus types pour manger pas cher : 20 €, 25 €, 30 € la semaine, pour 1 à 4 personnes, végétarien, vegan, sans four ou au micro-ondes. Avec liste de courses.",
  alternates: { canonical: "/menus", languages: { fr: "/menus", en: "/en/meal-plans", "x-default": "/menus" } },
};

const GROUP_ORDER: MenuPageGroup[] = ["budget", "foyer", "regime", "cuisine", "style"];

export default function MenusIndexPage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Menus de la semaine pas chers",
          itemListElement: MENU_PAGES.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(`/menus/${p.slug}`),
            name: p.h1,
          })),
        }}
      />

      <header className="max-w-3xl space-y-5">
        <h1 className="text-4xl font-semibold sm:text-5xl">Menus de la semaine pas chers</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">
          Des menus complets pour 7 jours, calculés par le générateur MealBudget : chaque menu respecte son budget et
          s&apos;accompagne de sa liste de courses par rayon et de ses recettes. Choisis celui qui te ressemble, ou crée le tien
          en 2 minutes.
        </p>
        <Button asChild size="lg">
          <Link href="/onboarding">
            Créer mon menu personnalisé
            <ArrowRight />
          </Link>
        </Button>
      </header>

      {GROUP_ORDER.map((group) => {
        const pages = MENU_PAGES.filter((p) => p.group === group);
        return (
          <section key={group} className="mt-12" aria-labelledby={`groupe-${group}`}>
            <h2 id={`groupe-${group}`} className="mb-4 text-2xl font-semibold">
              {MENU_GROUP_LABELS[group]}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pages.map((p) => {
                const plan = menuPagePlan(p);
                return (
                  <li key={p.slug}>
                    <Link
                      href={`/menus/${p.slug}`}
                      className="group flex h-full flex-col gap-2 rounded-2xl bg-card p-5 ring-[1.5px] ring-ink transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <span className="font-medium leading-snug group-hover:text-brand-500">{p.h1}</span>
                      {plan && (
                        <span className="tabular text-sm text-muted-foreground">
                          Courses : {euro(plan.total)} pour un budget de {euroRound(p.input.budget)} · {plan.meals.length} repas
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

      <p className="mt-12 max-w-3xl text-xs text-muted-foreground">{PRICE_DISCLAIMER}</p>
    </div>
  );
}
