import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { GUIDES } from "@/lib/seo/guides";
import { MENU_PAGES } from "@/lib/seo/menu-pages";

/** Menus mis en avant dans le pied de page (les recherches les plus courantes). */
const FOOTER_MENUS = [
  "menu-20-euros-semaine-midi-et-soir",
  "menu-25-euros-semaine-1-personne",
  "menu-40-euros-semaine-2-personnes",
  "menu-60-euros-semaine-famille-4-personnes",
  "menu-vegetarien-pas-cher-semaine",
  "menu-micro-ondes-uniquement",
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border/70 bg-card/60">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Des menus économiques, des recettes simples et ta liste de courses générée automatiquement.
          </p>
        </div>
        <FooterCol
          title="Produit"
          links={[
            { href: "/generateur", label: "Générateur de menus" },
            { href: "/recettes", label: "Recettes" },
            { href: "/etudiant", label: "Mode étudiant" },
            { href: "/tarifs", label: "Tarifs" },
          ]}
        />
        <FooterCol
          title="Menus types"
          links={[
            ...FOOTER_MENUS.map((slug) => {
              const p = MENU_PAGES.find((m) => m.slug === slug)!;
              return { href: `/menus/${p.slug}`, label: `Menu ${p.navLabel}` };
            }),
            { href: "/menus", label: "Tous les menus types" },
          ]}
        />
        <FooterCol title="Guides" links={GUIDES.map((g) => ({ href: `/guides/${g.slug}`, label: g.navLabel }))} />
        <FooterCol
          title="Informations"
          links={[
            { href: "/mentions-legales", label: "Mentions légales" },
            { href: "/confidentialite", label: "Confidentialité" },
            { href: "/cgu", label: "CGU / CGV" },
            { href: "/en", label: "English version" },
          ]}
        />
      </div>
      <div className="border-t border-border/70">
        <p className="container-page py-5 text-xs text-muted-foreground">
          © MealBudget. Prix indicatifs estimés, non contractuels. Vérifie toujours les étiquettes (allergènes, composition).
        </p>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
