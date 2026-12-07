/**
 * Offres et limites du modèle freemium.
 * Ces constantes sont la source unique utilisée par l'interface ET par les routes API.
 */

export type PlanTier = "free" | "premium";

export const LIMITS: Record<
  PlanTier,
  { generationsPerWeek: number; replacementsPerWeek: number; historyWeeks: number; customRecipes: number }
> = {
  free: { generationsPerWeek: 1, replacementsPerWeek: 3, historyWeeks: 4, customRecipes: 3 },
  premium: { generationsPerWeek: Infinity, replacementsPerWeek: Infinity, historyWeeks: Infinity, customRecipes: 30 },
};

export const OFFERS = {
  free: {
    id: "free",
    name: "Gratuit",
    price: 0,
    period: "",
    tagline: "Pour démarrer et tester",
    features: [
      "1 génération de menu par semaine",
      "Liste de courses complète et modifiable",
      "Toutes les recettes économiques",
      "3 remplacements de repas par semaine pour essayer",
      "Historique des 4 dernières semaines",
    ],
  },
  monthly: {
    id: "monthly",
    name: "Premium",
    price: 3.99,
    period: "/mois",
    tagline: "Pour planifier sans limite",
    features: [
      "Générations de menus illimitées",
      "Remplacement intelligent illimité",
      "Historique complet",
      "Optimisation du budget : économies applicables sans limite",
      "Plusieurs profils alimentaires enregistrés",
    ],
  },
  yearly: {
    id: "yearly",
    name: "Annuel",
    price: 29.99,
    period: "/an",
    tagline: "Premium pendant 12 mois",
    features: ["Tout Premium pendant 12 mois", "Soit environ 2,50 € par mois"],
  },
} as const;

export type PaidOffer = "monthly" | "yearly";
