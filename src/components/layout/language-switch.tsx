"use client";

import { Languages } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { EN } from "@/lib/i18n/messages-en";
import { setLocale, useLocale } from "@/lib/i18n/use-locale";
import { cn } from "@/lib/utils";

/**
 * Sélecteur de langue.
 *  - "app" : bascule l'application entre français et anglais, sur place.
 *  - "site" : sur le site public français, mène aux pages anglaises (/en).
 */
export function LanguageSwitch({ variant = "app", className }: { variant?: "app" | "site"; className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const next = locale === "en" ? "fr" : "en";

  const onClick = () => {
    setLocale(next);
    if (variant === "site" && next === "en") router.push("/en");
  };

  return (
    <button
      type="button"
      translate="no"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        className,
      )}
      aria-label={next === "en" ? "Switch to English" : "Passer en français"}
      lang={next}
    >
      <Languages className="size-4" aria-hidden="true" />
      {next === "en" ? "English" : "Français"}
    </button>
  );
}

/**
 * Applique la langue au document (attribut lang et titre de l'onglet) une fois la langue connue côté client.
 * Les titres des pages de l'application sont définis en français côté serveur ; en anglais, on les traduit ici.
 */
export function LocaleSync() {
  const locale = useLocale();
  const pathname = usePathname();
  useEffect(() => {
    if (locale !== "en" || pathname === "/en" || pathname.startsWith("/en/")) return;
    const [head, ...rest] = document.title.split(" · ");
    if (EN[head]) document.title = [EN[head], ...rest].join(" · ");
  }, [locale, pathname]);
  useEffect(() => {
    document.documentElement.lang = locale;
    // Ancien choix « English » fait via Google Traduction : on le convertit en vrai choix de langue.
    if (/(?:^|;\s*)googtrans=/.test(document.cookie) && !/(?:^|;\s*)mb-lang=/.test(document.cookie)) setLocale(locale);
  }, [locale]);
  return null;
}

/**
 * Sur les pages /en : mémorise l'anglais comme langue de l'application, sauf choix contraire,
 * et ouvre l'application en anglais quand on clique sur un lien vers elle (hors liens « Français »).
 */
export function EnglishLocaleInit() {
  useEffect(() => {
    if (!/(?:^|;\s*)mb-lang=/.test(document.cookie)) setLocale("en");
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href^='/']");
      if (!a || a.getAttribute("hreflang") === "fr") return;
      const href = a.getAttribute("href") ?? "";
      if (href === "/en" || href.startsWith("/en/")) return;
      setLocale("en");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}

/** Lien « Français » des pages anglaises : bascule aussi l'application en français. */
export function FrenchLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <a href={href} hrefLang="fr" lang="fr" className={className} onClick={() => setLocale("fr")}>
      {children}
    </a>
  );
}
