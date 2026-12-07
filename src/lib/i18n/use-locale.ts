"use client";

import { useCallback, useSyncExternalStore } from "react";
import { EN } from "./messages-en";
import { LOCALE_COOKIE, type Locale, parseLocale, translate } from "./locale";

const EVENT = "mb-locale-change";

function readCookie(): Locale | null {
  const match = document.cookie.match(/(?:^|;\s*)mb-lang=(fr|en)/);
  return parseLocale(match?.[1]);
}

/**
 * Langue active : le choix de l'utilisateur (cookie), sinon l'anglais sur les pages /en,
 * sinon le français. On ne se fie pas à la langue du navigateur : beaucoup de
 * francophones ont un téléphone ou une appli (Reddit, Instagram…) réglés en anglais,
 * et le site passait alors du français (pages publiques) à l'anglais (application).
 * Un ancien choix « English » via Google Traduction est repris.
 */
function currentLocale(): Locale {
  const fromCookie = readCookie();
  if (fromCookie) return fromCookie;
  if (/(?:^|;\s*)googtrans=\/fr\/en/.test(document.cookie)) return "en";
  const path = window.location.pathname;
  return path === "/en" || path.startsWith("/en/") ? "en" : "fr";
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

export function setLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
  // Nettoie l'ancien cookie de Google Traduction (l'application est désormais traduite).
  document.cookie = "googtrans=; path=/; max-age=0";
  document.documentElement.lang = locale;
  window.dispatchEvent(new Event(EVENT));
}

/** Langue active ("fr" pendant le rendu serveur, puis celle de l'utilisateur). */
export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, currentLocale, () => "fr");
}

/** Fonction de traduction : `t("Texte en français", { param })`. */
export function useT() {
  const locale = useLocale();
  return useCallback(
    (text: string, params?: Record<string, string | number>) => translate(EN, locale, text, params),
    [locale],
  );
}
