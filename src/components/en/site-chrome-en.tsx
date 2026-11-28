import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { FrenchLink } from "@/components/layout/language-switch";
import { Button } from "@/components/ui/button";
import { MENU_PAGES_EN } from "@/lib/seo/menu-pages-en";

/**
 * Header and footer of the English pages. Links into the app switch it to English
 * (see EnglishLocaleInit); the "Français" link switches it back to French.
 */
export function SiteHeaderEn({ frHref = "/" }: { frHref?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo href="/en" />
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          <Link href="/en/meal-plans" className="rounded-lg px-3 py-2 text-sm whitespace-nowrap text-muted-foreground hover:bg-muted hover:text-foreground">
            Meal plans
          </Link>
          <Link href="/en/recipes" className="rounded-lg px-3 py-2 text-sm whitespace-nowrap text-muted-foreground hover:bg-muted hover:text-foreground">
            Recipes
          </Link>
          <Link href="/en/guides" className="rounded-lg px-3 py-2 text-sm whitespace-nowrap text-muted-foreground hover:bg-muted hover:text-foreground">
            Guides
          </Link>
          <Link href="/en/pricing" className="rounded-lg px-3 py-2 text-sm whitespace-nowrap text-muted-foreground hover:bg-muted hover:text-foreground">
            Pricing
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <FrenchLink href={frHref} className="rounded-lg px-2.5 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
            Français
          </FrenchLink>
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/onboarding">Plan my week</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

export function SiteFooterEn() {
  const featured = [
    "meal-plan-20-euros-a-week-lunch-and-dinner",
    "meal-plan-25-euros-a-week-1-person",
    "meal-plan-40-euros-a-week-2-people",
    "family-meal-plan-60-euros-a-week-4-people",
    "cheap-vegetarian-meal-plan-week",
    "microwave-only-meal-plan",
  ];
  return (
    <footer className="mt-auto border-t border-border/70 bg-card/60">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-3">
        <div className="space-y-3">
          <Logo href="/en" />
          <p className="max-w-xs text-sm text-muted-foreground">
            Budget meal plans, simple recipes and an automatic shopping list, for students and small budgets in France.
          </p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">Meal plans</h2>
          <ul className="space-y-2">
            {featured.map((slug) => {
              const p = MENU_PAGES_EN.find((m) => m.slug === slug)!;
              return (
                <li key={slug}>
                  <Link href={`/en/meal-plans/${slug}`} className="text-sm text-muted-foreground hover:text-foreground">
                    {p.navLabel}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link href="/en/meal-plans" className="text-sm text-muted-foreground hover:text-foreground">
                All meal plans
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">MealBudget</h2>
          <ul className="space-y-2">
            <li>
              <Link href="/en/recipes" className="text-sm text-muted-foreground hover:text-foreground">
                Budget recipes
              </Link>
            </li>
            <li>
              <Link href="/en/guides" className="text-sm text-muted-foreground hover:text-foreground">
                Guides
              </Link>
            </li>
            <li>
              <Link href="/onboarding" className="text-sm text-muted-foreground hover:text-foreground">
                Plan my week
              </Link>
            </li>
            <li>
              <Link href="/en/pricing" className="text-sm text-muted-foreground hover:text-foreground">
                Pricing
              </Link>
            </li>
            <li>
              <Link href="/en/legal-notice" className="text-sm text-muted-foreground hover:text-foreground">
                Legal notice
              </Link>
            </li>
            <li>
              <Link href="/en/privacy" className="text-sm text-muted-foreground hover:text-foreground">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link href="/en/terms" className="text-sm text-muted-foreground hover:text-foreground">
                Terms of use and sale
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/70">
        <p className="container-page py-5 text-xs text-muted-foreground">
          © MealBudget. Indicative estimated prices, not contractual. Always check labels (allergens, ingredients).
        </p>
      </div>
    </footer>
  );
}
