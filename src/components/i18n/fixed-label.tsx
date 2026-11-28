"use client";

import { type ReactNode, useSyncExternalStore } from "react";
import { activeTranslation } from "@/lib/i18n/page-translate";

const noopSubscribe = () => () => {};

/** Vrai quand le visiteur a activé la traduction anglaise (cookie lu côté client uniquement). */
export function useEnglishTranslation(): boolean {
  return useSyncExternalStore(noopSubscribe, () => activeTranslation() === "en", () => false);
}

/**
 * Valeur dynamique (montant, compteur) à l'intérieur d'une phrase : exclue de la
 * traduction pour que React puisse continuer à la mettre à jour.
 */
export function Amount({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span translate="no" className={className ? `notranslate ${className}` : "notranslate"}>
      {children}
    </span>
  );
}

/**
 * Libellé court que Google Traduction rend mal hors contexte (« Mer » → « Sea »).
 * En anglais, on affiche notre propre traduction, protégée de Google (translate="no").
 */
export function FixedLabel({ fr, en }: { fr: string; en: string }) {
  const english = useEnglishTranslation();
  if (!english) return <>{fr}</>;
  return (
    <span translate="no" className="notranslate">
      {en}
    </span>
  );
}
