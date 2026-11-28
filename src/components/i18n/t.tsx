"use client";

import { useT } from "@/lib/i18n/use-locale";

/**
 * Texte traduit pour les composants serveur : <T>Texte français</T> ou
 * <T params={{ count: 3 }}>{"{count} recettes"}</T>. Le français sert de clé (voir messages-en.ts).
 */
export function T({ children, params }: { children: string; params?: Record<string, string | number> }) {
  const t = useT();
  return <>{t(children, params)}</>;
}
