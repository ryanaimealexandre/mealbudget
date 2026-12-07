import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExampleMenu } from "@/components/marketing/example-menu";
import { Faq } from "@/components/marketing/faq";
import { MenuShoppingList } from "@/components/marketing/menu-shopping-list";
import { RecipeCard } from "@/components/recipe/recipe-card";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DIET_LABELS, EQUIPMENT_LABELS } from "@/lib/catalog";
import type { GeneratorInput } from "@/lib/domain/types";
import { euro, euroRound, SLOT_LABELS } from "@/lib/format";
import { getMenuPage, MENU_PAGES, type MenuPage, relatedMenuPages } from "@/lib/seo/menu-pages";
import { enPageForFrSlug } from "@/lib/seo/menu-pages-en";
import { menuPagePlan } from "@/lib/seo/menu-plan";
import { absoluteUrl } from "@/lib/site";

export function generateStaticParams() {
  return MENU_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/menus/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = getMenuPage(slug);
  if (!page) return {};
  const en = enPageForFrSlug(page.slug);
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    alternates: {
      canonical: `/menus/${page.slug}`,
      languages: en
        ? { fr: `/menus/${page.slug}`, en: `/en/meal-plans/${en.slug}`, "x-default": `/menus/${page.slug}` }
        : undefined,
    },
    openGraph: { title: page.metaTitle, description: page.metaDescription, type: "article" },
  };
}

export default function MenuPageRoute({ params }: PageProps<"/menus/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page py-14"><Skeleton className="h-[480px] rounded-2xl" /></div>}>
      <MenuContent params={params} />
    </Suspense>
  );
}

function describeInput(input: GeneratorInput): string {
  const people = `${input.people} personne${input.people > 1 ? "s" : ""}`;
  const slots = input.slots.map((s) => SLOT_LABELS[s].toLowerCase()).join(", ");
  const equipment =
    input.equipment.length === 0 ? "sans équipement de cuisson" : input.equipment.map((e) => EQUIPMENT_LABELS[e].toLowerCase()).join(" + ");
  const diet = input.diet !== "omnivore" ? `, ${DIET_LABELS[input.diet].toLowerCase()}` : "";
  return `${people}, ${slots}, ${equipment}, ${input.maxPrepMinutes} min max par repas${diet}`;
}

function buildFaq(page: MenuPage, total: number, perPersonPerDay: number) {
  const { input } = page;
  return [
    {
      q: `Combien coûte ce menu ?`,
      a: `Avec nos prix indicatifs, la liste de courses de ce menu revient à ${euro(total)} pour la semaine (budget visé : ${euroRound(input.budget)}), soit environ ${euro(perPersonPerDay)} par personne et par jour. Le total compte des conditionnements entiers : les restes servent la semaine suivante.`,
    },
    {
      q: "Les prix sont-ils ceux de mon supermarché ?",
      a: "Non : ce sont des prix indicatifs estimés (ordre de grandeur en supermarché discount), pas un relevé en magasin. Dans l'application, tu peux modifier chaque prix pour qu'il corresponde à ton magasin, et le total est recalculé.",
    },
    {
      q: "Puis-je adapter ce menu à mes goûts ?",
      a: "Oui. Crée ton menu gratuitement : indique ton budget, ton équipement, tes allergies et ce que tu as déjà chez toi, puis remplace n'importe quel repas par une option moins chère, plus rapide ou plus simple.",
    },
    {
      q: input.people > 1 ? "Les quantités sont-elles calculées pour tout le foyer ?" : "Et si on est plusieurs ?",
      a:
        input.people > 1
          ? `Oui : chaque repas est prévu pour ${input.people} personnes et la liste de courses correspond aux quantités totales du foyer.`
          : "Le générateur calcule les portions et la liste de courses pour 1 à 8 personnes : il suffit d'indiquer le nombre de personnes.",
    },
  ];
}

async function MenuContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getMenuPage(slug);
  if (!page) notFound();
  const plan = menuPagePlan(page);
  if (!plan) notFound();
  const faq = buildFaq(page, plan.total, plan.perPersonPerDay);
  const related = relatedMenuPages(page);

  const facts = [
    { label: "Liste de courses", value: euro(plan.total), hint: `budget ${euroRound(page.input.budget)}` },
    { label: "Par personne et par jour", value: euro(plan.perPersonPerDay) },
    { label: "Par portion", value: euro(plan.perPortion) },
    { label: "Repas", value: String(plan.meals.length), hint: `${plan.recipes.length} recettes différentes` },
  ];

  return (
    <article className="container-page py-10 sm:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Accueil", item: absoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "Menus types", item: absoluteUrl("/menus") },
            { "@type": "ListItem", position: 3, name: page.navLabel, item: absoluteUrl(`/menus/${page.slug}`) },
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
            url: absoluteUrl(`/recettes/${r.slug}`),
            name: r.name,
          })),
        }}
      />

      <nav aria-label="Fil d'Ariane" className="mb-6 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Accueil
        </Link>{" "}
        /{" "}
        <Link href="/menus" className="hover:text-foreground">
          Menus types
        </Link>{" "}
        / <span>{page.navLabel}</span>
      </nav>

      <header className="max-w-3xl space-y-5">
        <h1 className="text-4xl font-semibold sm:text-5xl">{page.h1}</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">{page.angle}</p>
        <p className="text-sm text-muted-foreground">Réglages de ce menu : {describeInput(page.input)}.</p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/onboarding">
              Créer mon menu personnalisé
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="#liste-de-courses">Voir la liste de courses</a>
          </Button>
        </div>
      </header>

      <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {facts.map((f) => (
          <div key={f.label} className="rounded-2xl bg-card p-4 ring-[1.5px] ring-ink">
            <dt className="text-xs text-muted-foreground">{f.label}</dt>
            <dd className="tabular mt-1 font-heading text-2xl font-black">{f.value}</dd>
            {f.hint && <dd className="text-xs text-muted-foreground">{f.hint}</dd>}
          </div>
        ))}
      </dl>

      <section className="mt-14" aria-labelledby="menu">
        <h2 id="menu" className="mb-6 text-2xl font-semibold">
          Le menu jour par jour
        </h2>
        <ExampleMenu
          input={page.input}
          seed={page.seed}
          caption={`Menu calculé par le générateur MealBudget (${describeInput(page.input)}).`}
        />
      </section>

      <section className="mt-14" aria-labelledby="liste-de-courses">
        <h2 id="liste-de-courses" className="mb-6 text-2xl font-semibold">
          La liste de courses
        </h2>
        <MenuShoppingList list={plan.list} total={plan.total} />
      </section>

      <section className="mt-14" aria-labelledby="recettes">
        <h2 id="recettes" className="mb-6 text-2xl font-semibold">
          Les {plan.recipes.length} recettes de ce menu
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {plan.recipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} locale="fr" />
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="conseils">
        <h2 id="conseils" className="text-2xl font-semibold">
          Nos conseils
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {page.tips.map((t) => (
            <div key={t.title} className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
              <h3 className="font-semibold">{t.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14 max-w-3xl" aria-labelledby="faq">
        <h2 id="faq" className="mb-6 text-2xl font-semibold">
          Questions fréquentes
        </h2>
        <Faq items={faq} />
      </section>

      <aside className="mt-14 rounded-3xl bg-secondary p-8 text-center">
        <p className="text-2xl font-semibold text-secondary-foreground">Ton menu à toi, adapté à ton budget, en 2 minutes</p>
        <p className="mt-2 text-sm text-secondary-foreground/80">Gratuit, sans compte : budget, goûts, allergies et ce que tu as déjà dans tes placards.</p>
        <Button asChild size="lg" className="mt-5">
          <Link href="/onboarding">Créer mon menu gratuitement</Link>
        </Button>
      </aside>

      <nav aria-label="Autres menus types" className="mt-14">
        <h2 className="mb-3 text-lg font-semibold">Autres menus types</h2>
        <ul className="flex flex-wrap gap-2">
          {related.map((p) => (
            <li key={p.slug}>
              <Link href={`/menus/${p.slug}`} className="inline-block rounded-full bg-card px-4 py-2 text-sm ring-[1.5px] ring-ink hover:bg-muted">
                {p.navLabel}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/menus" className="inline-block rounded-full px-4 py-2 text-sm font-medium text-brand-500 hover:underline">
              Tous les menus types →
            </Link>
          </li>
        </ul>
      </nav>
    </article>
  );
}
