"use client";

import Link from "next/link";
import { LanguageSwitch } from "@/components/layout/language-switch";
import { useT } from "@/lib/i18n/use-locale";

/** Liens de l'en-tête des pages de connexion : essai sans compte et choix de la langue. */
export function AuthHeaderLinks() {
  const t = useT();
  return (
    <div className="flex items-center gap-2">
      <LanguageSwitch />
      <Link href="/generateur" className="text-sm text-muted-foreground hover:text-foreground">
        {t("Essayer sans compte")}
      </Link>
    </div>
  );
}
