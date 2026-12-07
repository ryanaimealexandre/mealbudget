"use client";

import { BookOpen, CalendarClock, ChefHat, CalendarDays, CookingPot, Gift, GraduationCap, HandCoins, LayoutDashboard, Refrigerator, ShoppingBasket, Sparkles, Trophy, UserRound, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account/account-provider";
import { useLocale, useT } from "@/lib/i18n/use-locale";
import { cn } from "@/lib/utils";
import { LanguageSwitch } from "./language-switch";

const NAV: {
  href: string;
  /** Équivalent anglais quand la page publique existe en anglais (recettes). */
  hrefEn?: string;
  label: string;
  short: string;
  icon: typeof LayoutDashboard;
  primary?: boolean;
  desktopOnly?: boolean;
}[] = [
  { href: "/tableau-de-bord", label: "Tableau de bord", short: "Accueil", icon: LayoutDashboard },
  { href: "/planning", label: "Planning", short: "Planning", icon: CalendarDays },
  { href: "/generateur", label: "Générer un menu", short: "Générer", icon: Sparkles, primary: true },
  { href: "/courses", label: "Liste de courses", short: "Courses", icon: ShoppingBasket },
  { href: "/frigo", label: "Vider mon frigo", short: "Frigo", icon: Refrigerator, desktopOnly: true },
  { href: "/fin-de-mois", label: "Mode fin de mois", short: "Fin de mois", icon: CalendarClock, desktopOnly: true },
  { href: "/batch-cooking", label: "Batch cooking", short: "Batch", icon: CookingPot, desktopOnly: true },
  { href: "/depenses", label: "Mes dépenses", short: "Dépenses", icon: Wallet, desktopOnly: true },
  { href: "/partage-des-frais", label: "Partage des frais", short: "Partage", icon: HandCoins, desktopOnly: true },
  { href: "/defis", label: "Défis", short: "Défis", icon: Trophy, desktopOnly: true },
  { href: "/recettes", hrefEn: "/en/recipes", label: "Recettes", short: "Recettes", icon: BookOpen, desktopOnly: true },
  { href: "/mes-recettes", label: "Mes recettes", short: "Mes recettes", icon: ChefHat, desktopOnly: true },
  { href: "/etudiant", label: "Mode étudiant", short: "Étudiant", icon: GraduationCap, desktopOnly: true },
  { href: "/parrainage", label: "Parrainage", short: "Parrainage", icon: Gift, desktopOnly: true },
  { href: "/profil", label: "Profil & réglages", short: "Profil", icon: UserRound },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Page des offres dans la langue de l'utilisateur. */
export function usePricingHref() {
  return useLocale() === "en" ? "/en/pricing" : "/tarifs";
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, tier, configured } = useAccount();
  const t = useT();
  const locale = useLocale();
  const pricingHref = usePricingHref();
  const hrefOf = (n: (typeof NAV)[number]) => (locale === "en" && n.hrefEn ? n.hrefEn : n.href);

  return (
    <div className="flex min-h-dvh">
      {/* Barre latérale (ordinateur) */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r-2 border-ink bg-paper px-3 py-5 lg:flex">
        <Logo className="px-2" />
        <nav aria-label={t("Navigation de l'application")} className="mt-8 flex flex-col gap-0.5">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={hrefOf(n)}
              aria-current={isActive(pathname, n.href) ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                isActive(pathname, n.href) && "bg-mustard font-semibold text-ink ring-[1.5px] ring-ink",
              )}
            >
              <n.icon className="size-4" />
              {t(n.label)}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <LanguageSwitch className="w-full justify-start px-3" />
          {tier !== "premium" && (
            <div className="rounded-2xl bg-ink p-4 text-paper">
              <p className="font-heading text-lg font-bold italic">{t("Passe Premium")}</p>
              <p className="mt-1 text-xs text-primary-foreground/75">{t("Générations et remplacements illimités pour 3,99 €/mois.")}</p>
              <Button asChild size="sm" variant="secondary" className="mt-3 w-full">
                <Link href={pricingHref}>{t("Voir les offres")}</Link>
              </Button>
            </div>
          )}
          <div className="rounded-xl px-3 py-2 text-xs text-muted-foreground">
            {user ? (
              <span className="block truncate">{t("Connecté : {email}", { email: user.email ?? "" })}</span>
            ) : configured ? (
              <Link href="/connexion" className="underline-offset-4 hover:underline">
                {t("Se connecter pour sauvegarder")}
              </Link>
            ) : (
              <span>{t("Mode local : données sur cet appareil")}</span>
            )}
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barre supérieure (mobile) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-background/90 px-4 backdrop-blur-lg lg:hidden">
          <Logo href="/tableau-de-bord" />
          <div className="flex items-center gap-1">
            <LanguageSwitch className="px-2 text-xs" />
            {tier === "premium" ? (
              <Badge className="bg-ink text-mustard">Premium</Badge>
            ) : (
              <Link href={pricingHref} className="sticker bg-mustard px-2.5 py-0.5 text-xs font-bold text-ink">
                Premium
              </Link>
            )}
            <Link href={locale === "en" ? "/en/recipes" : "/recettes"} aria-label={t("Recettes")} className="rounded-lg p-2 text-muted-foreground hover:bg-muted">
              <BookOpen className="size-5" />
            </Link>
          </div>
        </header>

        <main id="contenu" className="flex-1 pb-28 lg:pb-10">
          {children}
        </main>

        {/* Navigation basse (mobile) */}
        <nav
          aria-label={t("Navigation de l'application")}
          className="pb-safe fixed inset-x-0 bottom-0 z-40 px-3 pb-3 lg:hidden"
        >
          <ul className="mx-auto flex max-w-md items-center justify-between rounded-[26px] bg-ink px-2 py-2 shadow-[0_10px_30px_rgba(42,26,18,0.35)]">
            {NAV.filter((n) => !n.desktopOnly).map((n) => {
              const active = isActive(pathname, n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={hrefOf(n)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-w-14 flex-col items-center gap-0.5 rounded-[18px] px-2 py-1.5 text-[11px] font-semibold text-paper/80 transition-colors",
                      active && !n.primary && "bg-mustard text-ink",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-7 items-center justify-center rounded-full",
                        n.primary && "size-10 -my-1 border-2 border-paper bg-tomato text-white",
                      )}
                    >
                      <n.icon className="size-5" strokeWidth={2.25} />
                    </span>
                    {!n.primary && t(n.short)}
                    {n.primary && <span className="sr-only">{t(n.short)}</span>}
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
  params,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** Valeurs des {paramètres} du titre et de la description. */
  params?: Record<string, string | number>;
}) {
  const t = useT();
  return (
    <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{t(title, params)}</h1>
        {description && (
          <div className="text-sm text-muted-foreground sm:text-base">
            {typeof description === "string" ? t(description, params) : description}
          </div>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
