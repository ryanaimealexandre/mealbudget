"use client";

import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  ShoppingBasket,
  Sparkles,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account/account-provider";
import { cn } from "@/lib/utils";
import { FixedLabel } from "@/components/i18n/fixed-label";
import { TranslateButton } from "./translate-button";

// shortEn : libellé anglais fixe quand Google Traduction rend mal le mot seul (« Courses » → « Races »).
const NAV: {
  href: string;
  label: string;
  short: string;
  shortEn?: string;
  icon: typeof LayoutDashboard;
  primary?: boolean;
  desktopOnly?: boolean;
}[] = [
  { href: "/tableau-de-bord", label: "Tableau de bord", short: "Accueil", shortEn: "Home", icon: LayoutDashboard },
  { href: "/planning", label: "Planning", short: "Planning", icon: CalendarDays },
  { href: "/generateur", label: "Générer un menu", short: "Générer", icon: Sparkles, primary: true },
  { href: "/courses", label: "Liste de courses", short: "Courses", shortEn: "Shopping", icon: ShoppingBasket },
  { href: "/recettes", label: "Recettes", short: "Recettes", icon: BookOpen, desktopOnly: true },
  { href: "/etudiant", label: "Mode étudiant", short: "Étudiant", icon: GraduationCap, desktopOnly: true },
  { href: "/profil", label: "Profil & réglages", short: "Profil", icon: UserRound },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, tier, configured } = useAccount();

  return (
    <div className="flex min-h-dvh">
      {/* Barre latérale (ordinateur) */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border/70 bg-card/50 px-3 py-5 lg:flex">
        <Logo className="px-2" />
        <nav aria-label="Navigation de l'application" className="mt-8 flex flex-col gap-0.5">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(pathname, href) ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                isActive(pathname, href) && "bg-secondary font-medium text-secondary-foreground",
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <TranslateButton className="w-full justify-start px-3" />
          {tier !== "premium" && (
            <div className="rounded-2xl bg-brand-700 p-4 text-primary-foreground">
              <p className="text-sm font-semibold">Passe Premium</p>
              <p className="mt-1 text-xs text-primary-foreground/75">Générations et remplacements illimités pour 3,99 €/mois.</p>
              <Button asChild size="sm" variant="secondary" className="mt-3 w-full">
                <Link href="/tarifs">Voir les offres</Link>
              </Button>
            </div>
          )}
          <div className="rounded-xl px-3 py-2 text-xs text-muted-foreground">
            {user ? (
              <span className="block truncate">Connecté : {user.email}</span>
            ) : configured ? (
              <Link href="/connexion" className="underline-offset-4 hover:underline">
                Se connecter pour sauvegarder
              </Link>
            ) : (
              <span>Mode local : données sur cet appareil</span>
            )}
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barre supérieure (mobile) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border/60 bg-background/85 px-4 backdrop-blur-lg lg:hidden">
          <Logo href="/tableau-de-bord" />
          <div className="flex items-center gap-1">
            <TranslateButton className="px-2 text-xs" />
            {tier === "premium" ? (
              <Badge className="bg-brand-700 text-primary-foreground">Premium</Badge>
            ) : (
              <Link href="/tarifs" className="text-xs font-medium text-brand-500">
                Premium
              </Link>
            )}
            <Link href="/recettes" aria-label="Recettes" className="rounded-lg p-2 text-muted-foreground hover:bg-muted">
              <BookOpen className="size-5" />
            </Link>
          </div>
        </header>

        <main id="contenu" className="flex-1 pb-28 lg:pb-10">
          {children}
        </main>

        {/* Navigation basse (mobile) */}
        <nav
          aria-label="Navigation de l'application"
          className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 backdrop-blur-lg lg:hidden"
        >
          <ul className="mx-auto flex max-w-md items-end justify-around px-2 pt-1.5 pb-1.5">
            {NAV.filter((n) => !n.desktopOnly).map(({ href, short, shortEn, icon: Icon, primary }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-w-14 flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[11px] text-muted-foreground",
                      active && "text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-8 items-center justify-center rounded-full transition-colors",
                        primary && "size-11 -mt-4 bg-primary text-primary-foreground shadow-md",
                        !primary && active && "bg-secondary text-secondary-foreground",
                      )}
                    >
                      <Icon className={primary ? "size-5" : "size-[18px]"} />
                    </span>
                    {shortEn ? <FixedLabel fr={short} en={shortEn} /> : short}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}

/** En-tête de page homogène dans l'application. */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        {description && <div className="text-sm text-muted-foreground sm:text-base">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
