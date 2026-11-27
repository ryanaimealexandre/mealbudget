/** Configuration publique du site (SEO, liens absolus). */
export const SITE = {
  name: "MealBudget",
  tagline: "Mange toute la semaine avec 25 €, sans te prendre la tête.",
  description:
    "Planificateur de repas économique : indique ton budget, ton équipement et tes goûts, MealBudget génère ton menu de la semaine, les recettes et la liste de courses avec des prix indicatifs.",
  // Ordre : URL explicite → domaine de production fourni par Vercel → local.
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}`) ||
    "http://localhost:3000"
  ).replace(/\/$/, ""),
  locale: "fr_FR",
};

export function absoluteUrl(path = "/"): string {
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export const PRICE_DISCLAIMER =
  "Prix indicatifs estimés (ordre de grandeur en supermarché discount), non issus d'un relevé en magasin. Les prix réels varient selon l'enseigne et la période : tu peux les modifier.";
