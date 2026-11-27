import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { GUIDES } from "@/lib/seo/guides";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border/70 bg-card/60">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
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
        <FooterCol title="Guides" links={GUIDES.map((g) => ({ href: `/guides/${g.slug}`, label: g.navLabel }))} />
        <FooterCol
          title="Informations"
          links={[
            { href: "/mentions-legales", label: "Mentions légales" },
            { href: "/confidentialite", label: "Confidentialité" },
            { href: "/cgu", label: "Conditions d'utilisation" },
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
