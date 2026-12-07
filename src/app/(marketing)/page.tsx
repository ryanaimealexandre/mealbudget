import {
  ArrowRight,
  CalendarCheck,
  Leaf,
  ListChecks,
  PiggyBank,
  RefreshCw,
  Salad,
  ShoppingBasket,
  Smartphone,
  SlidersHorizontal,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ExampleMenu } from "@/components/marketing/example-menu";
import { Faq } from "@/components/marketing/faq";
import { HeroDemo } from "@/components/marketing/hero-demo";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { OFFERS } from "@/lib/billing/plans";
import { RECIPES } from "@/lib/catalog";
import { DEFAULT_INPUT } from "@/lib/domain/schemas";
import type { GeneratorInput } from "@/lib/domain/types";
import { generatePlan } from "@/lib/engine";
import { euro } from "@/lib/format";
import { MENU_PAGES } from "@/lib/seo/menu-pages";
import { absoluteUrl, SITE } from "@/lib/site";
import { isStripeConfigured } from "@/lib/stripe/config";

export const metadata: Metadata = {
  title: { absolute: "MealBudget — Mange toute la semaine avec 25 €, sans te prendre la tête" },
  description: SITE.description,
  alternates: { canonical: "/", languages: { fr: "/", en: "/en", "x-default": "/" } },
};

/** Menus types mis en avant sous l'exemple (maillage interne). */
const HOME_MENUS = [
  "menu-20-euros-semaine-midi-et-soir",
  "menu-35-euros-semaine-2-personnes",
  "menu-60-euros-semaine-famille-4-personnes",
  "menu-vegetarien-pas-cher-semaine",
  "menu-micro-ondes-uniquement",
  "menu-lunchbox-froid-le-midi",
];

const FAQ = [
  {
    q: "Est-ce vraiment gratuit ?",
    a: "Oui. L'offre gratuite permet de générer 1 menu par semaine avec sa liste de courses et l'accès à toutes les recettes. Premium (3,99 €/mois) débloque les générations et remplacements illimités.",
  },
  {
    q: "D'où viennent les prix ?",
    a: "Ce sont des prix indicatifs estimés pour donner un ordre de grandeur, pas des prix relevés en magasin. Tu peux modifier le prix de chaque produit pour qu'il corresponde à ton supermarché, et tout est recalculé.",
  },
  {
    q: "Comment le budget est-il respecté ?",
    a: "Le moteur calcule le coût réel du panier en conditionnements entiers et choisit des recettes qui partagent leurs ingrédients. Si ton budget est trop juste pour tes critères, il te le dit et propose des pistes d'économies.",
  },
  {
    q: "Je n'ai qu'un micro-ondes, ça marche ?",
    a: "Oui. Indique ton équipement (plaques, four, micro-ondes, air fryer ou aucun) : seules les recettes réalisables te seront proposées.",
  },
  {
    q: "Mes allergies sont-elles prises en compte ?",
    a: "Oui, les recettes contenant les allergènes sélectionnés sont exclues. Vérifie néanmoins toujours les étiquettes, car les compositions varient selon les marques.",
  },
  {
    q: "Faut-il créer un compte ?",
    a: "Non, tu peux tout utiliser sans compte : tes menus sont alors enregistrés sur ton appareil. Le compte permet de les retrouver partout.",
  },
];

const SCENARIOS: { label: string; input: GeneratorInput }[] = [
  { label: "1 personne · midi et soir", input: { ...DEFAULT_INPUT, budget: 20, slots: ["dejeuner", "diner"] } },
  { label: "1 personne · 3 repas par jour", input: { ...DEFAULT_INPUT, budget: 25 } },
  { label: "2 personnes · midi et soir", input: { ...DEFAULT_INPUT, budget: 40, people: 2, slots: ["dejeuner", "diner"] } },
  { label: "2 personnes · 3 repas par jour", input: { ...DEFAULT_INPUT, budget: 50, people: 2 } },
];

export default function HomePage() {
  const paymentsEnabled = isStripeConfigured();
  const scenarios = SCENARIOS.map((s, i) => ({ ...s, result: generatePlan(s.input, { seed: 100 + i }) }));

  return (
    <>
      {/* Nom du site et logo affichés par Google dans les résultats. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE.name,
          alternateName: "MealBudget.eu",
          url: absoluteUrl("/"),
          inLanguage: "fr-FR",
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: SITE.name,
          url: absoluteUrl("/"),
          logo: absoluteUrl("/icons/icon-512.png"),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: SITE.name,
          url: absoluteUrl("/"),
          applicationCategory: "LifestyleApplication",
          operatingSystem: "Web",
          inLanguage: "fr-FR",
          description: SITE.description,
          offers: [
            { "@type": "Offer", name: OFFERS.free.name, price: "0", priceCurrency: "EUR" },
            { "@type": "Offer", name: "Premium mensuel", price: String(OFFERS.monthly.price), priceCurrency: "EUR" },
            { "@type": "Offer", name: "Premium annuel", price: String(OFFERS.yearly.price), priceCurrency: "EUR" },
          ],
        }}
      />

      {/* ───────── Hero ───────── */}
      <section className="relative overflow-hidden">
        <div className="container-page relative grid grid-cols-1 items-center gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.1fr)_1fr] lg:py-24">
          <div className="animate-fade-up space-y-6">
            <p className="sticker inline-flex items-center gap-2 bg-paper px-3 py-1 text-xs font-semibold">
              <Leaf className="size-3.5 text-basil" />
              Planificateur de repas pour petits budgets
            </p>
            <h1 className="text-[2.75rem] leading-[1.02] font-black sm:text-6xl lg:text-7xl">
              Mange <em className="text-primary">toute la semaine</em> avec seulement{" "}
              <span className="inline-block -rotate-3 rounded-2xl border-[3px] border-ink bg-mustard px-3 not-italic shadow-hard">25 €</span>.
            </h1>
            <p className="max-w-xl text-lg text-foreground/80">
              Des repas économiques, des menus personnalisés et ta liste de courses générée automatiquement.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/onboarding">
                  Créer mon menu gratuitement
                  <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="#exemple">Voir un exemple de menu</Link>
              </Button>
            </div>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <CalendarCheck className="size-4 text-brand-500" />7 jours planifiés
              </li>
              <li className="flex items-center gap-1.5">
                <ShoppingBasket className="size-4 text-brand-500" />
                Liste de courses automatique
              </li>
              <li className="flex items-center gap-1.5">
                <Smartphone className="size-4 text-brand-500" />
                Sans compte, sur mobile
              </li>
            </ul>
          </div>
          <div className="animate-fade-up [animation-delay:120ms]">
            <HeroDemo />
          </div>
        </div>
      </section>

      {/* ───────── Comment ça marche ───────── */}
      <section id="fonctionnement" className="scroll-mt-20 border-y-2 border-ink bg-paper py-16 sm:py-20">
        <div className="container-page">
          <h2 className="max-w-2xl text-3xl font-black sm:text-5xl">Ton menu de la semaine en 3 étapes</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: SlidersHorizontal,
                title: "Tu donnes tes contraintes",
                body: "Budget, nombre de personnes, équipement, temps, régime, allergies et aliments que tu n'aimes pas.",
              },
              {
                icon: Salad,
                title: "On compose ta semaine",
                body: "Petits-déjeuners, déjeuners et dîners choisis pour partager leurs ingrédients et coller à ton budget.",
              },
              {
                icon: ListChecks,
                title: "Tu fais tes courses",
                body: "Une liste regroupée par rayon, avec les quantités, les prix indicatifs et des cases à cocher.",
              },
            ].map((step, i) => (
              <li key={step.title} className="rounded-3xl bg-background p-6 shadow-hard ring-2 ring-ink">
                <div className="flex items-center gap-3">
                  <span
                    className={[
                      "flex size-12 items-center justify-center rounded-2xl font-heading text-2xl font-black ring-2 ring-ink",
                      ["bg-tomato text-white", "bg-mustard text-ink", "bg-basil text-white"][i],
                    ].join(" ")}
                  >
                    {i + 1}
                  </span>
                  <step.icon className="size-5 text-muted-foreground" />
                </div>
                <h3 className="mt-4 text-xl font-bold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── Exemples de budgets ───────── */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <h2 className="text-3xl font-black sm:text-5xl">Ce que donne ton budget</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Résultats calculés par notre moteur avec des prix indicatifs, pour des menus réalisables avec plaques et micro-ondes en
            30 minutes maximum.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {scenarios.map(({ label, input, result }) => (
              <div key={label} className="rounded-3xl bg-card p-5 ring-[1.5px] ring-ink">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="tabular mt-2 font-heading text-4xl font-black">{euro(input.budget)}</p>
                {result.ok && (
                  <>
                    <p className="mt-3 text-sm">
                      <span className="font-medium">{result.meals.length} repas</span> · panier estimé{" "}
                      <span className="tabular font-medium">{euro(result.summary.shoppingTotal)}</span>
                    </p>
                    <p className={result.summary.overBudget ? "mt-1 text-xs text-warning" : "mt-1 text-xs text-success"}>
                      {result.summary.overBudget ? "Légèrement au-dessus du budget" : "Dans le budget"}
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Exemple de menu ───────── */}
      <section id="exemple" className="scroll-mt-20 pb-16 sm:pb-20">
        <div className="container-page">
          <h2 className="text-3xl font-black sm:text-5xl">Un exemple de semaine à 25 €</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Chaque plat est cliquable : ingrédients, quantités et étapes de préparation.
          </p>
          <div className="mt-8">
            <ExampleMenu
              input={{ ...DEFAULT_INPUT, budget: 25 }}
              seed={25}
              caption="Exemple généré pour 1 personne, 3 repas par jour, plaques + micro-ondes."
            />
          </div>
          <nav aria-label="Menus types" className="mt-8">
            <p className="mb-3 text-sm font-semibold">D&apos;autres menus types, avec leur liste de courses :</p>
            <ul className="flex flex-wrap gap-2">
              {HOME_MENUS.map((slug) => {
                const p = MENU_PAGES.find((m) => m.slug === slug)!;
                return (
                  <li key={slug}>
                    <Link href={`/menus/${p.slug}`} className="sticker inline-block bg-card px-4 py-2 text-sm font-medium hover:bg-secondary">
                      {p.navLabel}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link href="/menus" className="inline-block rounded-full px-4 py-2 text-sm font-medium text-brand-500 hover:underline">
                  Tous les menus types →
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </section>

      {/* ───────── Avantages ───────── */}
      <section className="bg-ink py-16 text-paper sm:py-20">
        <div className="container-page">
          <h2 className="max-w-2xl text-3xl font-black sm:text-5xl">Pensé pour les petits budgets, pas pour les chefs</h2>
          <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: PiggyBank, title: "Le vrai prix du panier", body: "Calculé en paquets entiers, comme en caisse, avec alerte si ton budget est dépassé." },
              { icon: Leaf, title: "Zéro gaspillage", body: "Les recettes réutilisent les mêmes ingrédients : la boîte de tomates ouverte lundi finit mercredi." },
              { icon: RefreshCw, title: "Remplacement intelligent", body: "Un plat ne te tente pas ? 3 alternatives : moins chère, plus rapide ou plus simple." },
              { icon: SlidersHorizontal, title: "Adapté à ta cuisine", body: "Micro-ondes seul, plaques, four, air fryer ou rien du tout : uniquement des recettes faisables." },
              { icon: ShoppingBasket, title: "Liste de courses vivante", body: "Coche, ajuste les quantités, corrige un prix : le total se met à jour instantanément." },
              { icon: Smartphone, title: "Mobile d'abord", body: "Conçu pour être utilisé d'une main dans les rayons du supermarché." },
            ].map((f) => (
              <div key={f.title}>
                <f.icon className="size-6 text-brand-300" />
                <h3 className="mt-3 text-lg font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm text-paper/75">{f.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-12 text-sm text-paper/70">
            {RECIPES.length} recettes économiques vérifiées, calculées à partir de leurs ingrédients.
          </p>
        </div>
      </section>

      {/* ───────── Tarifs ───────── */}
      <section id="tarifs" className="scroll-mt-20 py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-black sm:text-5xl">Gratuit pour commencer</h2>
            <p className="mt-3 text-muted-foreground">Passe Premium quand tu veux planifier sans limite.</p>
          </div>
          <div className="mt-10">
            <PricingCards paymentsEnabled={paymentsEnabled} />
          </div>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section className="pb-16 sm:pb-20">
        <div className="container-page grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div>
            <h2 className="text-3xl font-black sm:text-5xl">Questions fréquentes</h2>
            <p className="mt-3 text-muted-foreground">Tout ce qu&apos;il faut savoir avant de créer ton premier menu.</p>
          </div>
          <Faq items={FAQ} />
        </div>
      </section>

      {/* ───────── CTA final ───────── */}
      <section className="pb-20">
        <div className="container-page">
          <div className="rounded-[2rem] bg-primary px-6 py-12 text-center text-white shadow-hard-lg ring-2 ring-ink sm:px-12">
            <h2 className="text-3xl font-black sm:text-5xl">
              Ta semaine de repas, réglée en <em>2 minutes</em>.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-white/90">Sans compte, sans carte bancaire.</p>
            <Button asChild size="lg" variant="secondary" className="mt-8 shadow-hard">
              <Link href="/onboarding">
                Créer mon menu gratuitement
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
