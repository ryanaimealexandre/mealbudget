import { DEFAULT_INPUT } from "../domain/schemas";
import type { GeneratorInput } from "../domain/types";

/**
 * Pages « menu type » (SEO) : chaque page correspond à une recherche précise
 * (« menu 25 € semaine », « menu végétarien pas cher »…) et affiche un menu
 * RÉELLEMENT généré par le moteur avec une graine fixe, sa liste de courses et
 * son coût. Aucun chiffre n'est saisi à la main : tout est calculé au build.
 *
 * Les graines ont été choisies pour que chaque menu respecte son budget ;
 * le test `menu-pages.test.ts` le vérifie à chaque modification du moteur.
 */
export type MenuPageGroup = "budget" | "foyer" | "regime" | "cuisine" | "style";

export type MenuPage = {
  slug: string;
  group: MenuPageGroup;
  /** Libellé court (liens, fil d'Ariane). */
  navLabel: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  /** Paragraphe propre à la page (angle, public visé). */
  angle: string;
  tips: { title: string; body: string }[];
  input: GeneratorInput;
  seed: number;
};

export const MENU_GROUP_LABELS: Record<MenuPageGroup, string> = {
  budget: "Par budget (1 personne)",
  foyer: "Pour 2, 3 ou 4 personnes",
  regime: "Régimes et allergies",
  cuisine: "Selon ta cuisine et ton temps",
  style: "Lunchbox et saison",
};

const base = DEFAULT_INPUT;
const LUNCH_DINNER: GeneratorInput["slots"] = ["dejeuner", "diner"];
const WITH_OVEN: GeneratorInput["equipment"] = ["plaques", "four", "micro-ondes"];

const TIP_PACKS = {
  title: "Pense en paquets entiers",
  body: "Le prix affiché correspond à des conditionnements entiers (un paquet de pâtes, une boîte de tomates) : les restes servent la semaine suivante.",
};
const TIP_PANTRY = {
  title: "Indique ce que tu as déjà",
  body: "Dans le générateur, ajoute les produits de ton frigo et de tes placards : le menu les utilise en priorité et ta liste de courses rétrécit.",
};
const TIP_SWAP = {
  title: "Remplace ce qui ne te plaît pas",
  body: "Chaque repas peut être remplacé par une option moins chère, plus rapide ou plus simple, avec le nouveau total recalculé.",
};

export const MENU_PAGES: MenuPage[] = [
  // ───────────── Par budget (1 personne) ─────────────
  {
    slug: "menu-20-euros-semaine-midi-et-soir",
    group: "budget",
    navLabel: "20 € · midi et soir",
    h1: "Menu de la semaine à 20 € : déjeuner et dîner pour 1 personne",
    metaTitle: "Menu à 20 € la semaine (midi et soir) + liste de courses",
    metaDescription:
      "Un menu complet de 14 repas pour 20 € par semaine : déjeuners et dîners, recettes simples et liste de courses avec prix indicatifs.",
    angle:
      "20 € pour une semaine, c'est le budget serré de beaucoup d'étudiants et de jeunes actifs. En se concentrant sur le déjeuner et le dîner, c'est faisable sans manger la même chose tous les jours : le menu ci-dessous réutilise les mêmes produits de base sur plusieurs recettes pour ne rien acheter en double.",
    tips: [
      { title: "Mise sur les légumineuses", body: "Lentilles, pois chiches et haricots apportent des protéines pour quelques centimes par portion." },
      TIP_PACKS,
      TIP_PANTRY,
    ],
    input: { ...base, budget: 20, slots: LUNCH_DINNER },
    seed: 16,
  },
  {
    slug: "menu-25-euros-semaine-1-personne",
    group: "budget",
    navLabel: "25 € · 1 personne",
    h1: "Menu de la semaine à 25 € pour 1 personne (3 repas par jour)",
    metaTitle: "Menu à 25 € la semaine pour 1 personne + liste de courses",
    metaDescription:
      "21 repas pour 25 € : petit-déjeuner, déjeuner et dîner pendant 7 jours, avec des plaques et un micro-ondes (sans four). Recettes et liste de courses.",
    angle:
      "C'est le budget de référence de MealBudget : 25 € pour manger trois fois par jour pendant une semaine, avec seulement des plaques de cuisson et un micro-ondes, donc sans four. Idéal pour une chambre étudiante ou un petit studio.",
    tips: [
      { title: "Un petit-déjeuner qui se répète", body: "Garder le même petit-déjeuner plusieurs jours permet d'acheter en grand format, donc moins cher." },
      TIP_PACKS,
      TIP_SWAP,
    ],
    input: { ...base, budget: 25 },
    seed: 1,
  },
  {
    slug: "menu-30-euros-semaine-1-personne",
    group: "budget",
    navLabel: "30 € · 1 personne",
    h1: "Menu de la semaine à 30 € pour 1 personne",
    metaTitle: "Menu à 30 € la semaine pour 1 personne : 21 repas",
    metaDescription:
      "Un menu équilibré pour 30 € par semaine : 21 repas simples, plus de variété et une liste de courses par rayon avec prix indicatifs.",
    angle:
      "Avec 30 € par semaine, on garde une bonne marge : le menu reste économique et il te reste de quoi ajouter un fruit, un dessert ou un produit plaisir. Le générateur ne cherche pas à dépenser tout le budget, il cherche le panier le plus malin.",
    tips: [
      { title: "Garde une marge", body: "La différence avec ton budget peut servir à acheter des fruits de saison ou à constituer un petit stock de placard." },
      TIP_PANTRY,
      TIP_SWAP,
    ],
    input: { ...base, budget: 30 },
    seed: 1,
  },
  {
    slug: "menu-40-euros-semaine-1-personne",
    group: "budget",
    navLabel: "40 € · 1 personne, avec four",
    h1: "Menu de la semaine à 40 € pour 1 personne, avec four",
    metaTitle: "Menu à 40 € la semaine pour 1 personne (avec four)",
    metaDescription:
      "Un menu de 21 repas pour 40 € maximum avec four et jusqu'à 45 minutes de cuisine : gratins, plats rôtis et liste de courses.",
    angle:
      "Avec 40 € et un four, le choix s'élargit : gratins, plats rôtis, quiches. Le menu ci-dessous autorise jusqu'à 45 minutes par repas. Le panier reste bien en dessous du budget : la différence est autant d'économies.",
    tips: [
      { title: "Profite du four pour cuire en double", body: "Un gratin ou un plat rôti se prépare pour deux repas : un pour le soir, un pour le lendemain." },
      TIP_PACKS,
      TIP_SWAP,
    ],
    input: { ...base, budget: 40, equipment: WITH_OVEN, maxPrepMinutes: 45 },
    seed: 1,
  },

  // ───────────── Pour 2, 3 ou 4 personnes ─────────────
  {
    slug: "menu-30-euros-semaine-2-personnes-midi-et-soir",
    group: "foyer",
    navLabel: "30 € · 2 personnes, midi et soir",
    h1: "Menu à 30 € la semaine pour 2 personnes (déjeuner et dîner)",
    metaTitle: "Menu pas cher pour 2 : 30 € la semaine, midi et soir",
    metaDescription:
      "14 repas pour deux personnes avec 30 € : déjeuners et dîners économiques, recettes simples et liste de courses par rayon.",
    angle:
      "Pour un couple ou des colocataires, cuisiner à deux coûte moins cher par personne : les paquets sont mieux utilisés et il y a moins de restes. Ce menu couvre le déjeuner et le dîner pour deux.",
    tips: [
      { title: "Cuisinez ensemble, payez moins", body: "À deux, un paquet de pâtes ou une boîte de tomates est terminé plus vite : moins de gaspillage." },
      TIP_PACKS,
      TIP_SWAP,
    ],
    input: { ...base, budget: 30, people: 2, slots: LUNCH_DINNER },
    seed: 1,
  },
  {
    slug: "menu-35-euros-semaine-2-personnes",
    group: "foyer",
    navLabel: "35 € · 2 personnes",
    h1: "Menu de la semaine à 35 € pour 2 personnes",
    metaTitle: "Menu à 35 € la semaine pour 2 personnes + courses",
    metaDescription:
      "42 portions pour deux pendant 7 jours avec 35 € : petits-déjeuners, déjeuners et dîners, recettes simples et liste de courses.",
    angle:
      "Trois repas par jour pour deux personnes avec 35 €, soit moins de 2,50 € par personne et par jour avec nos prix indicatifs. Le menu privilégie les recettes qui partagent leurs ingrédients.",
    tips: [{ title: "Partagez le petit-déjeuner", body: "Un même petit-déjeuner pour les deux permet d'acheter les flocons, le lait ou le pain en grand format." }, TIP_PACKS, TIP_PANTRY],
    input: { ...base, budget: 35, people: 2 },
    seed: 1,
  },
  {
    slug: "menu-40-euros-semaine-2-personnes",
    group: "foyer",
    navLabel: "40 € · 2 personnes",
    h1: "Menu de la semaine à 40 € pour 2 personnes",
    metaTitle: "Menu à 40 € la semaine pour 2 : 3 repas par jour",
    metaDescription:
      "Un menu pour deux à 40 € par semaine : 21 repas chacun, plats chauds, recettes faciles et liste de courses avec prix indicatifs.",
    angle:
      "Avec 40 € pour deux, le menu gagne en variété tout en restant économique. Chaque recette est donnée pour deux portions et la liste de courses est déjà calculée pour le foyer.",
    tips: [TIP_PACKS, TIP_SWAP, TIP_PANTRY],
    input: { ...base, budget: 40, people: 2 },
    seed: 1,
  },
  {
    slug: "menu-50-euros-semaine-2-personnes",
    group: "foyer",
    navLabel: "50 € · 2 personnes, avec four",
    h1: "Menu de la semaine à 50 € pour 2 personnes, avec four",
    metaTitle: "Menu à 50 € la semaine pour 2 personnes (avec four)",
    metaDescription:
      "Menu pour deux avec four et jusqu'à 45 minutes de préparation, pour 50 € maximum la semaine : recettes, portions et liste de courses.",
    angle:
      "Pour deux personnes qui ont un four et un peu plus de temps, ce menu ajoute gratins et plats au four, tout en restant largement sous les 50 €.",
    tips: [{ title: "Un plat au four, deux repas", body: "Préparez une grande portion au four le dimanche et gardez-en pour le lundi." }, TIP_PACKS, TIP_SWAP],
    input: { ...base, budget: 50, people: 2, equipment: WITH_OVEN, maxPrepMinutes: 45 },
    seed: 1,
  },
  {
    slug: "menu-50-euros-semaine-3-personnes",
    group: "foyer",
    navLabel: "50 € · 3 personnes",
    h1: "Menu de la semaine à 50 € pour 3 personnes",
    metaTitle: "Menu à 50 € la semaine pour 3 personnes + courses",
    metaDescription:
      "Un menu économique pour trois : 3 repas par jour pendant 7 jours pour 50 €, recettes simples et liste de courses par rayon.",
    angle:
      "Nourrir trois personnes pendant une semaine avec 50 € demande de bien choisir ses recettes : plats complets à base de féculents et de légumineuses, et ingrédients partagés entre plusieurs repas.",
    tips: [TIP_PACKS, TIP_PANTRY, TIP_SWAP],
    input: { ...base, budget: 50, people: 3 },
    seed: 1,
  },
  {
    slug: "menu-60-euros-semaine-famille-4-personnes",
    group: "foyer",
    navLabel: "60 € · famille de 4",
    h1: "Menu de la semaine à 60 € pour une famille de 4",
    metaTitle: "Menu famille 4 personnes à 60 € la semaine + courses",
    metaDescription:
      "Un menu familial économique : 3 repas par jour pour 4 personnes avec 60 € par semaine, recettes simples et liste de courses.",
    angle:
      "Pour une famille de quatre, 60 € par semaine pour tous les repas, c'est serré mais possible avec des plats familiaux simples : pâtes, riz, lentilles, soupes et plats mijotés qui plaisent à tout le monde.",
    tips: [
      { title: "Des plats qui plaisent aux enfants", body: "Remplace en un clic un plat qui ne passerait pas par une alternative aussi économique." },
      TIP_PACKS,
      TIP_PANTRY,
    ],
    input: { ...base, budget: 60, people: 4 },
    seed: 1,
  },
  {
    slug: "menu-80-euros-semaine-famille-4-personnes",
    group: "foyer",
    navLabel: "80 € · famille de 4, avec four",
    h1: "Menu de la semaine à 80 € pour une famille de 4, avec four",
    metaTitle: "Menu famille 4 personnes à 80 € la semaine (avec four)",
    metaDescription:
      "Menu familial avec four et jusqu'à 45 minutes de cuisine, pour 80 € maximum par semaine et 4 personnes : recettes et liste de courses.",
    angle:
      "Avec un four et 80 € pour quatre, le menu peut inclure gratins, plats rôtis et quiches, tout en laissant une marge sur le budget pour les extras de la semaine.",
    tips: [{ title: "Cuisine le week-end", body: "Les plats au four se préparent en grande quantité le week-end et se réchauffent facilement en semaine." }, TIP_PACKS, TIP_SWAP],
    input: { ...base, budget: 80, people: 4, equipment: WITH_OVEN, maxPrepMinutes: 45 },
    seed: 1,
  },

  // ───────────── Régimes et allergies ─────────────
  {
    slug: "menu-vegetarien-pas-cher-semaine",
    group: "regime",
    navLabel: "Végétarien · 30 €",
    h1: "Menu végétarien pas cher pour la semaine (30 €)",
    metaTitle: "Menu végétarien pas cher : une semaine pour 30 €",
    metaDescription:
      "Un menu végétarien économique de 21 repas pour 30 € maximum : légumineuses, œufs, légumes, recettes simples et liste de courses.",
    angle:
      "Manger végétarien coûte souvent moins cher : sans viande ni poisson, les protéines viennent des œufs, des produits laitiers et des légumineuses, qui sont parmi les aliments les plus économiques.",
    tips: [
      { title: "Associe céréales et légumineuses", body: "Riz et lentilles, semoule et pois chiches : l'association apporte des protéines complètes." },
      TIP_PACKS,
      TIP_SWAP,
    ],
    input: { ...base, budget: 30, diet: "vegetarien" },
    seed: 1,
  },
  {
    slug: "menu-vegetarien-2-personnes",
    group: "regime",
    navLabel: "Végétarien · 2 personnes",
    h1: "Menu végétarien pour 2 personnes à moins de 45 € la semaine",
    metaTitle: "Menu végétarien pour 2 pas cher : semaine à 45 €",
    metaDescription:
      "Un menu végétarien pour deux personnes, 3 repas par jour pendant 7 jours pour 45 € maximum, avec recettes et liste de courses.",
    angle:
      "Pour un couple végétarien, ce menu couvre les trois repas de la journée pour deux, sans viande ni poisson, avec des portions et une liste de courses déjà calculées pour le foyer.",
    tips: [TIP_PACKS, TIP_PANTRY, TIP_SWAP],
    input: { ...base, budget: 45, people: 2, diet: "vegetarien" },
    seed: 1,
  },
  {
    slug: "menu-vegan-pas-cher-semaine",
    group: "regime",
    navLabel: "Vegan · 30 €",
    h1: "Menu vegan pas cher pour la semaine (30 €)",
    metaTitle: "Menu vegan pas cher : une semaine pour 30 €",
    metaDescription:
      "21 repas 100 % végétaux pour 30 € maximum : légumineuses, tofu, céréales et légumes, recettes faciles et liste de courses.",
    angle:
      "Un menu vegan économique repose sur des produits simples : lentilles, pois chiches, haricots, tofu, riz, pâtes et légumes. Aucun produit animal, et une liste de courses calculée au plus juste.",
    tips: [
      { title: "Le tofu, une protéine abordable", body: "Le tofu nature se cuisine sauté, en curry ou croustillant et reste bon marché." },
      TIP_PACKS,
      TIP_SWAP,
    ],
    input: { ...base, budget: 30, diet: "vegan" },
    seed: 1,
  },
  {
    slug: "menu-sans-porc-pas-cher",
    group: "regime",
    navLabel: "Sans porc · 25 €",
    h1: "Menu sans porc pas cher pour la semaine (25 €)",
    metaTitle: "Menu sans porc pas cher : une semaine pour 25 €",
    metaDescription:
      "Un menu économique sans porc ni dérivés : 21 repas pour 25 € maximum, recettes simples et liste de courses avec prix indicatifs.",
    angle:
      "Ce menu exclut le porc et tous ses dérivés (lardons, jambon). Il reste économique grâce aux légumineuses, aux œufs et aux conserves de poisson.",
    tips: [TIP_PACKS, TIP_PANTRY, TIP_SWAP],
    input: { ...base, budget: 25, diet: "sans-porc" },
    seed: 1,
  },
  {
    slug: "menu-pescetarien-pas-cher",
    group: "regime",
    navLabel: "Pescétarien · 25 €",
    h1: "Menu pescétarien pas cher pour la semaine (25 €)",
    metaTitle: "Menu pescétarien pas cher : une semaine pour 25 €",
    metaDescription:
      "Un menu sans viande mais avec poisson pour 25 € maximum la semaine : thon, sardines, légumineuses, recettes faciles et courses.",
    angle:
      "Le régime pescétarien exclut la viande mais garde le poisson. Les conserves de thon et de sardines sont des sources de protéines très économiques, qui se gardent longtemps au placard.",
    tips: [{ title: "Les conserves de poisson", body: "Thon et sardines en boîte se gardent des mois et s'intègrent à des pâtes, salades ou tartines." }, TIP_PACKS, TIP_SWAP],
    input: { ...base, budget: 25, diet: "pescetarien" },
    seed: 1,
  },
  {
    slug: "menu-sans-gluten-pas-cher",
    group: "regime",
    navLabel: "Sans gluten · 35 €",
    h1: "Menu sans gluten pas cher pour la semaine (35 €)",
    metaTitle: "Menu sans gluten pas cher : une semaine pour 35 €",
    metaDescription:
      "21 repas sans ingrédient contenant du gluten pour 35 € maximum : riz, pommes de terre, légumineuses, recettes et liste de courses.",
    angle:
      "Ce menu écarte les ingrédients qui contiennent du gluten (pâtes de blé, pain, semoule…) et s'appuie sur le riz, les pommes de terre et les légumineuses. Vérifie toujours les étiquettes : certains produits peuvent contenir des traces.",
    tips: [
      { title: "Riz et pommes de terre", body: "Ce sont les féculents sans gluten les plus économiques : ils servent de base à la plupart des plats." },
      { title: "Lis les étiquettes", body: "Les risques de traces varient selon les marques : vérifie toujours la mention « sans gluten » si tu es cœliaque." },
      TIP_SWAP,
    ],
    input: { ...base, budget: 35, allergens: ["gluten"] },
    seed: 1,
  },
  {
    slug: "menu-sans-lactose-pas-cher",
    group: "regime",
    navLabel: "Sans lactose · 30 €",
    h1: "Menu sans lactose pas cher pour la semaine (30 €)",
    metaTitle: "Menu sans lactose pas cher : une semaine pour 30 €",
    metaDescription:
      "Un menu économique sans produits laitiers contenant du lactose : 21 repas pour 30 € maximum, recettes simples et liste de courses.",
    angle:
      "Ce menu écarte les ingrédients contenant du lactose (lait, crème, fromages…) tout en restant économique. Vérifie toujours les étiquettes des produits que tu achètes.",
    tips: [{ title: "Boisson végétale au petit-déjeuner", body: "La boisson soja remplace le lait dans le porridge et reste économique." }, TIP_PACKS, TIP_SWAP],
    input: { ...base, budget: 30, allergens: ["lactose"] },
    seed: 1,
  },

  // ───────────── Selon ta cuisine et ton temps ─────────────
  {
    slug: "menu-micro-ondes-uniquement",
    group: "cuisine",
    navLabel: "Micro-ondes uniquement",
    h1: "Menu de la semaine avec seulement un micro-ondes (30 €)",
    metaTitle: "Menu micro-ondes pour la semaine : 21 repas pour 30 €",
    metaDescription:
      "Pas de plaques ni de four ? Un menu complet réalisable au micro-ondes pour 30 € maximum : recettes faciles et liste de courses.",
    angle:
      "Pas de plaques, pas de four : seulement un micro-ondes, comme dans beaucoup de chambres étudiantes ou de bureaux. Toutes les recettes de ce menu se préparent au micro-ondes ou sans cuisson.",
    tips: [
      { title: "Couvre tes plats", body: "Un couvercle ou une assiette retournée évite que le plat ne sèche et accélère la cuisson." },
      TIP_PACKS,
      TIP_SWAP,
    ],
    input: { ...base, budget: 30, equipment: ["micro-ondes"] },
    seed: 1,
  },
  {
    slug: "menu-sans-cuisson-semaine",
    group: "cuisine",
    navLabel: "Sans cuisson",
    h1: "Menu de la semaine sans cuisson (35 €)",
    metaTitle: "Menu sans cuisson pour la semaine : 21 repas pour 35 €",
    metaDescription:
      "Aucun équipement ? Un menu de 21 repas sans cuisson pour 35 € maximum : salades, wraps, sandwichs et liste de courses.",
    angle:
      "Sans aucun équipement de cuisson (logement temporaire, déménagement, été), on peut quand même bien manger : salades composées, wraps, sandwichs et tartines, avec des conserves et des légumes crus.",
    tips: [
      { title: "Les conserves sont tes alliées", body: "Pois chiches, haricots, maïs, thon : déjà cuits, ils se mangent tels quels dans une salade." },
      TIP_PACKS,
      TIP_SWAP,
    ],
    input: { ...base, budget: 35, equipment: [] },
    seed: 1,
  },
  {
    slug: "menu-air-fryer-pas-cher",
    group: "cuisine",
    navLabel: "Air fryer",
    h1: "Menu de la semaine au air fryer, pas cher (30 €)",
    metaTitle: "Menu air fryer pas cher : une semaine pour 30 €",
    metaDescription:
      "Un menu économique pour cuisiner au air fryer (et au micro-ondes) : 21 repas pour 30 € maximum, recettes et liste de courses.",
    angle:
      "Le air fryer (friteuse sans huile) remplace un petit four : pommes de terre, gratins, pizzas tortilla ou tofu croustillant. Ce menu est pensé pour un air fryer et un micro-ondes, sans plaques.",
    tips: [{ title: "Ne surcharge pas le panier", body: "Une seule couche d'aliments dans le panier du air fryer donne une cuisson plus homogène." }, TIP_PACKS, TIP_SWAP],
    input: { ...base, budget: 30, equipment: ["air-fryer", "micro-ondes"] },
    seed: 1,
  },
  {
    slug: "menu-avec-four-pas-cher",
    group: "cuisine",
    navLabel: "Avec four · 25 €",
    h1: "Menu de la semaine avec four, pas cher (25 €)",
    metaTitle: "Menu pas cher avec four : une semaine pour 25 €",
    metaDescription:
      "Plaques, four et micro-ondes : un menu de 21 repas pour 25 € maximum, avec recettes au four et liste de courses.",
    angle:
      "Avec des plaques, un four et un micro-ondes, toutes les recettes du catalogue sont possibles. Ce menu reste sous 25 € en choisissant les plats les plus économiques.",
    tips: [TIP_PACKS, TIP_PANTRY, TIP_SWAP],
    input: { ...base, budget: 25, equipment: WITH_OVEN },
    seed: 1,
  },
  {
    slug: "menu-rapide-15-minutes",
    group: "cuisine",
    navLabel: "15 minutes max",
    h1: "Menu de la semaine rapide : 15 minutes maximum par repas",
    metaTitle: "Menu rapide : repas en 15 minutes max, 30 € la semaine",
    metaDescription:
      "Pas le temps de cuisiner ? 21 repas prêts en 15 minutes maximum pour 30 € la semaine : recettes express et liste de courses.",
    angle:
      "Pour les semaines chargées, chaque recette de ce menu se prépare en 15 minutes maximum, cuisson comprise. Le budget est un peu plus élevé, car les recettes les plus rapides ne sont pas toujours les moins chères.",
    tips: [
      { title: "Prépare la veille", body: "Les overnight oats ou une salade se préparent le soir pour le lendemain : zéro minute le matin." },
      TIP_PACKS,
      TIP_SWAP,
    ],
    input: { ...base, budget: 30, maxPrepMinutes: 15 },
    seed: 1,
  },

  // ───────────── Lunchbox et saison ─────────────
  {
    slug: "menu-lunchbox-froid-le-midi",
    group: "style",
    navLabel: "Lunchbox : froid le midi",
    h1: "Menu lunchbox : froid le midi, chaud le soir (25 €)",
    metaTitle: "Menu lunchbox pas cher : froid le midi, 25 € la semaine",
    metaDescription:
      "Pas de micro-ondes au travail ou en cours ? Des déjeuners froids à emporter et un plat chaud le soir, pour 25 € la semaine.",
    angle:
      "Quand on mange au bureau ou à la fac sans micro-ondes, il faut des déjeuners qui se mangent froids : salades complètes, wraps, sandwichs. Le soir, place à un plat chaud.",
    tips: [
      { title: "Une boîte hermétique", body: "Les salades de légumineuses se gardent 2 à 3 jours au frais : prépare-en pour plusieurs midis." },
      TIP_PACKS,
      TIP_SWAP,
    ],
    input: { ...base, budget: 25, temperature: "froid-midi" },
    seed: 2,
  },
  {
    slug: "menu-ete-plats-froids",
    group: "style",
    navLabel: "Été : plats froids",
    h1: "Menu d'été pas cher : plats froids pour la semaine (30 €)",
    metaTitle: "Menu d'été pas cher : plats froids, 30 € la semaine",
    metaDescription:
      "Quand il fait chaud : un menu de plats froids et frais (salades, wraps, taboulé) pour 30 € la semaine, avec liste de courses.",
    angle:
      "Quand il fait chaud, on a envie de fraîcheur et de passer le moins de temps possible derrière les plaques. Ce menu privilégie les salades, wraps et taboulés.",
    tips: [{ title: "Cuisine le matin", body: "Cuis riz, semoule ou lentilles le matin quand il fait frais, puis assemble tes salades au dernier moment." }, TIP_PACKS, TIP_SWAP],
    input: { ...base, budget: 30, temperature: "froid" },
    seed: 1,
  },
];

export function getMenuPage(slug: string): MenuPage | undefined {
  return MENU_PAGES.find((p) => p.slug === slug);
}

/** Pages proches (même groupe d'abord), pour le maillage interne. */
export function relatedMenuPages(page: MenuPage, count = 6): MenuPage[] {
  const same = MENU_PAGES.filter((p) => p.slug !== page.slug && p.group === page.group);
  const others = MENU_PAGES.filter((p) => p.slug !== page.slug && p.group !== page.group);
  return [...same, ...others].slice(0, count);
}
