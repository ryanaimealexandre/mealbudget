/**
 * Langue de l'application (FR par défaut, EN au choix).
 *
 * Le choix est mémorisé dans le cookie `mb-lang` (lu côté client) : les pages
 * restent statiques et la langue s'applique dès l'hydratation.
 */
export type Locale = "fr" | "en";

export const LOCALE_COOKIE = "mb-lang";

export function parseLocale(value: string | null | undefined): Locale | null {
  return value === "en" || value === "fr" ? value : null;
}

/** Lit la langue dans un en-tête Cookie (routes API). */
export function localeFromCookieHeader(header: string | null): Locale {
  const match = header?.match(/(?:^|;\s*)mb-lang=(fr|en)/);
  return (match?.[1] as Locale | undefined) ?? "fr";
}

/**
 * Traduit une chaîne française (clé) vers la langue voulue. Les paramètres
 * `{nom}` sont remplacés. Une chaîne absente du dictionnaire reste en français.
 */
export function translate(
  dict: Record<string, string>,
  locale: Locale,
  text: string,
  params?: Record<string, string | number>,
): string {
  let out = locale === "en" ? (dict[text] ?? text) : text;
  if (params) {
    for (const [k, v] of Object.entries(params)) out = out.split(`{${k}}`).join(String(v));
  }
  return out;
}
