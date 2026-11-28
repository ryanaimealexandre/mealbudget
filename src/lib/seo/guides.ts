import { RECIPES, recipeFacts } from "../catalog";
import { DEFAULT_INPUT } from "../domain/schemas";
import type { GeneratorInput, Recipe } from "../domain/types";

/**
 * Pages guides (SEO). Le contenu est éditorial et générique : aucune
 * statistique ni témoignage inventés. Les exemples de menus sont produits
 * par le vrai moteur, avec des prix indicatifs clairement signalés.
 */
export type Guide = {
  slug: string;
  navLabel: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  intro: string[];
  tips: { title: string; body: string }[];
  /** Exemple de menu généré par le moteur (graine fixe). */
  example?: { input: GeneratorInput; seed: number; caption: string };
  /** Sélection de recettes du catalogue mise en avant. */
  recipes?: (r: Recipe) => boolean;
  recipesTitle?: string;
  faq: { q: string; a: string }[];
};

const base = DEFAULT_INPUT;

export const GUIDES: Guide[] = [
  {
    slug: "manger-avec-20-euros-par-semaine",
    navLabel: "Manger avec 20 € par semaine",
    title: "Manger avec 20 € par semaine : la méthode et un menu type",
    metaTitle: "Manger avec 20 € par semaine : menu type et liste de courses",
    metaDescription:
      "Comment manger avec 20 € par semaine : les produits à privilégier, la méthode pour réutiliser les ingrédients et un exemple de menu avec liste de courses.",
    intro: [
      "Manger avec 20 € par semaine est un objectif serré mais atteignable si l'on organise ses repas autour de quelques produits de base vendus en grand conditionnement : pâtes, riz, lentilles, flocons d'avoine, conserves de tomates et légumes qui se gardent.",
      "Le vrai levier n'est pas de trouver « la recette la moins chère », mais de réutiliser les mêmes ingrédients sur plusieurs repas pour ne rien acheter en double et ne rien jeter. C'est exactement ce que fait le générateur MealBudget.",
    ],
    tips: [
      { title: "Planifie avant d'acheter", body: "Un menu décidé à l'avance évite les achats impulsifs et les produits qui finissent à la poubelle." },
      { title: "Raisonne en paquets, pas en grammes", body: "Une boîte de tomates concassées sert pour deux ou trois plats : choisis des recettes qui la terminent." },
      { title: "Mise sur les légumineuses", body: "Lentilles, pois chiches et haricots rouges apportent des protéines à petit prix et se conservent longtemps." },
      { title: "Cuisine en double", body: "Un dahl ou un chili cuisiné pour deux repas te fait gagner du temps et de l'argent." },
      { title: "Utilise ce que tu as déjà", body: "Indique dans MealBudget les produits de ton placard : ils ne seront pas ajoutés au panier." },
    ],
    example: {
      input: { ...base, budget: 20, slots: ["dejeuner", "diner"] },
      // Graine choisie pour un panier sous 20 € (vérifié par menu-pages.test.ts).
      seed: 16,
      caption: "Exemple généré pour 1 personne, déjeuner et dîner, plaques + micro-ondes, 30 minutes maximum.",
    },
    faq: [
      {
        q: "Peut-on vraiment manger avec 20 € par semaine ?",
        a: "Oui pour le déjeuner et le dîner, avec des recettes simples à base de féculents, de légumineuses et de légumes qui se conservent. Pour trois repas par jour, prévois plutôt autour de 25 € avec nos prix indicatifs.",
      },
      {
        q: "Les prix affichés sont-ils ceux de mon supermarché ?",
        a: "Non. Ce sont des prix indicatifs estimés pour donner un ordre de grandeur. Tu peux les modifier dans ta liste de courses pour qu'ils correspondent à ton magasin.",
      },
      {
        q: "Et si je dépasse le budget ?",
        a: "MealBudget te prévient et propose des remplacements moins chers. Tu peux aussi indiquer les produits que tu as déjà chez toi.",
      },
    ],
  },
  {
    slug: "manger-avec-25-euros-par-semaine",
    navLabel: "Manger avec 25 € par semaine",
    title: "Manger avec 25 € par semaine, petit-déjeuner compris",
    metaTitle: "Manger avec 25 € par semaine : menu complet et liste de courses",
    metaDescription:
      "Un menu de 7 jours (petit-déjeuner, déjeuner, dîner) pour environ 25 € : la méthode, les produits malins et un exemple généré avec sa liste de courses.",
    intro: [
      "Avec 25 € par semaine, il est possible de prévoir trois repas par jour pour une personne en s'appuyant sur des petits-déjeuners très économiques (porridge, tartines) et des plats qui partagent leurs ingrédients.",
      "Le générateur MealBudget calcule le prix de ton panier en conditionnements entiers, c'est-à-dire ce que tu paies réellement en caisse, et pas seulement le coût des portions.",
    ],
    tips: [
      { title: "Un petit-déjeuner simple et répétable", body: "Flocons d'avoine, lait et une banane : rassasiant et parmi les options les moins chères." },
      { title: "Deux ou trois bases pour la semaine", body: "Pâtes, riz ou semoule, choisis-en quelques-unes et fais-les tourner." },
      { title: "Des protéines économiques", body: "Œufs, lentilles, pois chiches, thon en boîte : varie-les selon ton régime." },
      { title: "Les surgelés sont tes amis", body: "Épinards ou poêlées surgelés : pas de gaspillage, tu prends juste ce qu'il faut." },
    ],
    example: {
      input: { ...base, budget: 25 },
      seed: 25,
      caption: "Exemple généré pour 1 personne, 3 repas par jour, plaques + micro-ondes, 30 minutes maximum.",
    },
    faq: [
      {
        q: "Le menu est-il équilibré ?",
        a: "Le générateur vise un apport calorique raisonnable chaque jour et varie les féculents, mais il ne remplace pas un avis médical ou diététique.",
      },
      {
        q: "Puis-je changer un repas que je n'aime pas ?",
        a: "Oui, chaque repas a un bouton « Remplacer » qui propose une option moins chère, plus rapide ou plus simple, et recalcule le budget.",
      },
    ],
  },
  {
    slug: "repas-etudiant-pas-cher",
    navLabel: "Repas étudiant pas cher",
    title: "Repas étudiant pas cher : idées, astuces et menu de la semaine",
    metaTitle: "Repas étudiant pas cher : idées de recettes et menu économique",
    metaDescription:
      "Des idées de repas étudiants pas chers et rapides, réalisables avec des plaques ou un micro-ondes, et un menu de la semaine généré avec sa liste de courses.",
    intro: [
      "Entre les cours, le budget serré et une kitchenette souvent minimaliste, cuisiner quand on est étudiant demande des recettes rapides, avec peu d'ingrédients et peu d'équipement.",
      "MealBudget part de ton équipement réel (plaques, micro-ondes, four, air fryer… ou rien du tout) et de ton temps disponible pour ne te proposer que des recettes faisables.",
    ],
    tips: [
      { title: "Moins de 5 ingrédients", body: "Les recettes courtes coûtent moins cher et se font même les soirs de partiels." },
      { title: "Le meal prep du dimanche", body: "Prépare une grosse portion de chili ou de dahl : 2 ou 3 repas sont réglés." },
      { title: "Les produits longue conservation", body: "Pâtes, riz, conserves et surgelés évitent de jeter des produits frais oubliés." },
      { title: "Le micro-ondes suffit souvent", body: "Pommes de terre, pâtes, œufs brouillés ou bols de nouilles se font très bien au micro-ondes." },
    ],
    example: {
      // 25 € n'est pas tenable avec 20 minutes max : l'exemple autorise 30 minutes (vérifié par menu-pages.test.ts).
      input: { ...base, budget: 25, maxPrepMinutes: 30 },
      seed: 1,
      caption: "Exemple généré pour 1 étudiant, 3 repas par jour, plaques + micro-ondes, 30 minutes maximum.",
    },
    recipes: (r) => r.kind === "plat" && recipeFacts(r).ingredientCount <= 5 && r.prepMinutes <= 20,
    recipesTitle: "Recettes rapides avec 5 ingrédients maximum",
    faq: [
      {
        q: "Je n'ai qu'un micro-ondes, ça marche ?",
        a: "Oui : sélectionne uniquement « Micro-ondes » dans ton équipement, le générateur ne proposera que des recettes compatibles.",
      },
      {
        q: "Faut-il créer un compte ?",
        a: "Non, tu peux générer ton menu sans compte. Le compte sert à retrouver tes menus sur plusieurs appareils.",
      },
    ],
  },
  {
    slug: "recettes-moins-de-2-euros",
    navLabel: "Recettes à moins de 2 €",
    title: "Recettes à moins de 2 € la portion",
    metaTitle: "Recettes à moins de 2 € la portion : idées simples et économiques",
    metaDescription:
      "Une sélection de recettes simples à moins de 2 € la portion (prix indicatifs) : pâtes, lentilles, œufs, riz… avec ingrédients et étapes.",
    intro: [
      "Voici les recettes de notre catalogue dont le coût estimé par portion est inférieur à 2 €. Le coût est calculé au prorata des quantités utilisées, avec des prix indicatifs.",
      "Pour connaître le vrai montant de tes courses, génère un menu : MealBudget calcule alors le panier en paquets entiers et optimise la réutilisation des ingrédients.",
    ],
    tips: [
      { title: "Le coût par portion ne dit pas tout", body: "Une recette à 1 € peut demander un pot d'épices entier : c'est pour ça que le générateur raisonne sur la semaine." },
      { title: "Les assaisonnements facultatifs", body: "Herbes, ail ou épices signalés « facultatif » ne sont pas comptés : utilise-les si tu en as." },
    ],
    recipes: (r) => recipeFacts(r).costPerPortion < 2,
    recipesTitle: "Toutes nos recettes à moins de 2 € la portion",
    faq: [
      {
        q: "Comment le prix est-il calculé ?",
        a: "En multipliant la quantité de chaque ingrédient par son prix indicatif au kilo, au litre ou à la pièce. Les basiques comme le sel ou l'huile sont inclus au prorata.",
      },
    ],
  },
  {
    slug: "menu-economique-semaine",
    navLabel: "Menu économique de la semaine",
    title: "Menu économique pour la semaine, avec liste de courses",
    metaTitle: "Menu économique de la semaine : exemple pour 2 et liste de courses",
    metaDescription:
      "Un exemple de menu économique pour la semaine à deux, généré automatiquement avec la liste de courses et le coût estimé du panier.",
    intro: [
      "Un menu de la semaine bien construit est le moyen le plus simple de réduire sa facture de courses : on achète uniquement ce qui est prévu et chaque produit sert plusieurs fois.",
      "L'exemple ci-dessous a été généré pour deux personnes. Le tien s'adaptera à ton budget, ton équipement, tes goûts et tes allergies.",
    ],
    tips: [
      { title: "Commence par ton budget", body: "Fixe un montant réaliste, le générateur fait le reste et t'alerte si c'est trop juste." },
      { title: "Coche au fil des rayons", body: "La liste est triée par rayon et se coche directement depuis ton téléphone." },
      { title: "Ajuste les prix", body: "Modifie le prix d'un produit en un clic pour coller à ton magasin : tout est recalculé." },
    ],
    example: {
      input: { ...base, budget: 40, people: 2, slots: ["dejeuner", "diner"], equipment: ["plaques", "four", "micro-ondes"] },
      seed: 40,
      caption: "Exemple généré pour 2 personnes, déjeuner et dîner, plaques + four + micro-ondes, 30 minutes maximum.",
    },
    faq: [
      {
        q: "Le menu peut-il convenir à une famille ?",
        a: "Oui, indique jusqu'à 8 personnes : les quantités et la liste de courses sont multipliées en conséquence.",
      },
      {
        q: "Puis-je exclure des aliments ?",
        a: "Oui, tu peux exclure n'importe quel ingrédient du catalogue, choisir ton régime et tes allergies.",
      },
    ],
  },
  {
    slug: "repas-faciles-micro-ondes",
    navLabel: "Repas faciles au micro-ondes",
    title: "Repas faciles au micro-ondes",
    metaTitle: "Repas faciles au micro-ondes : recettes économiques et rapides",
    metaDescription:
      "Des recettes faciles et économiques réalisables au micro-ondes (ou sans cuisson), idéales en studio ou en résidence étudiante.",
    intro: [
      "Pas de plaques, pas de four ? Un micro-ondes permet déjà de préparer des repas complets : pommes de terre garnies, pâtes, bols de nouilles, œufs brouillés ou burritos.",
      "Sélectionne « Micro-ondes » comme seul équipement dans le générateur pour obtenir un menu entièrement réalisable avec ton appareil.",
    ],
    tips: [
      { title: "Couvre et remue", body: "Un couvercle adapté et un mélange à mi-cuisson assurent une cuisson homogène." },
      { title: "Les pâtes au micro-ondes", body: "Couvre largement d'eau dans un grand bol et compte le temps du paquet plus 3 minutes environ." },
      { title: "Pense aux recettes sans cuisson", body: "Salades de légumineuses, wraps froids et overnight oats complètent bien le micro-ondes." },
    ],
    example: {
      input: { ...base, budget: 30, equipment: ["micro-ondes"] },
      seed: 3,
      caption: "Exemple généré pour 1 personne, 3 repas par jour, micro-ondes uniquement.",
    },
    recipes: (r) => r.equipment.includes("micro-ondes"),
    recipesTitle: "Recettes réalisables au micro-ondes",
    faq: [
      {
        q: "Les recettes sans cuisson sont-elles incluses ?",
        a: "Oui, les recettes qui ne demandent aucun équipement sont toujours compatibles.",
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export function guideRecipes(guide: Guide): Recipe[] {
  return guide.recipes ? RECIPES.filter(guide.recipes) : [];
}
