import type { Recipe } from "../domain/types";

/**
 * Base de recettes économiques.
 *
 * Règles de rédaction :
 *  - quantités PAR PORTION, dans l'unité de base de l'ingrédient (g / ml / pièce) ;
 *  - uniquement des ingrédients présents dans ingredients.ts (vérifié par les tests) ;
 *  - recettes simples, réalisables avec au moins un des équipements listés ;
 *  - `optional: true` = ingrédient d'assaisonnement facultatif : la recette
 *    fonctionne sans, il n'est donc pas compté dans le coût ni la liste de courses.
 *
 * Le coût, les calories, les allergènes et la compatibilité avec les régimes
 * sont CALCULÉS à partir des ingrédients (voir catalog/index.ts) : rien n'est
 * saisi à la main, pour éviter les incohérences.
 */
export const RECIPES: Recipe[] = [
  // ════════════════════════ PETITS-DÉJEUNERS ════════════════════════
  {
    id: "porridge-banane", slug: "porridge-banane", name: "Porridge à la banane", kind: "petit-dejeuner",
    description: "Un bol chaud et rassasiant, prêt en 5 minutes.", emoji: "🥣", hue: 40,
    prepMinutes: 5, difficulty: 1, equipment: ["micro-ondes", "plaques"],
    ingredients: [ { id: "flocons-avoine", qty: 50 }, { id: "lait", qty: 200 }, { id: "bananes", qty: 0.5 }, { id: "sucre", qty: 5 } ],
    steps: [
      "Mélange les flocons d'avoine et le lait dans un bol (micro-ondes) ou une petite casserole.",
      "Fais chauffer 2 minutes au micro-ondes en remuant à mi-cuisson, ou 4 minutes à feu doux.",
      "Coupe la demi-banane en rondelles et dépose-la sur le porridge. Sucre selon ton goût.",
    ],
  },
  {
    id: "porridge-pomme", slug: "porridge-pomme", name: "Porridge pomme & sucre", kind: "petit-dejeuner",
    description: "La version d'hiver du porridge, avec des dés de pomme fondants.", emoji: "🍎", hue: 10,
    prepMinutes: 7, difficulty: 1, equipment: ["micro-ondes", "plaques"],
    ingredients: [ { id: "flocons-avoine", qty: 50 }, { id: "lait", qty: 200 }, { id: "pommes", qty: 0.5 }, { id: "sucre", qty: 5 } ],
    steps: [
      "Coupe la demi-pomme en petits dés.",
      "Mélange flocons, lait et pomme, puis chauffe 2 min 30 au micro-ondes (ou 5 minutes à feu doux) en remuant.",
      "Laisse reposer 1 minute et sucre légèrement.",
    ],
  },
  {
    id: "porridge-vegan", slug: "porridge-vegan-soja-banane", name: "Porridge vegan soja-banane", kind: "petit-dejeuner",
    description: "Le porridge 100 % végétal à la boisson soja.", emoji: "🌱", hue: 95,
    prepMinutes: 5, difficulty: 1, equipment: ["micro-ondes", "plaques"],
    ingredients: [ { id: "flocons-avoine", qty: 50 }, { id: "boisson-soja", qty: 200 }, { id: "bananes", qty: 0.5 } ],
    steps: [
      "Écrase la demi-banane à la fourchette dans un bol.",
      "Ajoute les flocons et la boisson soja, mélange.",
      "Chauffe 2 minutes au micro-ondes ou 4 minutes à la casserole en remuant.",
    ],
  },
  {
    id: "overnight-oats", slug: "overnight-oats-sans-cuisson", name: "Overnight oats (sans cuisson)", kind: "petit-dejeuner",
    description: "Préparé la veille, prêt à emporter le matin. Aucun appareil nécessaire.", emoji: "🫙", hue: 30,
    prepMinutes: 5, difficulty: 1, equipment: [],
    ingredients: [ { id: "flocons-avoine", qty: 50 }, { id: "lait", qty: 150 }, { id: "yaourt", qty: 0.5 }, { id: "pommes", qty: 0.5 } ],
    steps: [
      "Dans un bocal, mélange les flocons, le lait et le demi-yaourt.",
      "Ajoute la demi-pomme coupée en petits dés.",
      "Ferme et laisse au réfrigérateur toute la nuit. Mélange avant de déguster.",
    ],
    tips: "Prépare 2 ou 3 bocaux d'un coup pour les matins pressés.",
  },
  {
    id: "yaourt-fruits-rouges", slug: "yaourt-flocons-fruits-rouges", name: "Bol yaourt, flocons & fruits rouges", kind: "petit-dejeuner",
    description: "Frais et sans cuisson : sors les fruits rouges du congélateur la veille.", emoji: "🫐", hue: 300,
    prepMinutes: 3, difficulty: 1, equipment: [],
    ingredients: [ { id: "yaourt", qty: 1 }, { id: "flocons-avoine", qty: 30 }, { id: "fruits-rouges", qty: 60 }, { id: "sucre", qty: 5 } ],
    steps: [
      "La veille, mets les fruits rouges à décongeler dans un bol au réfrigérateur.",
      "Le matin, verse le yaourt dans un bol, ajoute les flocons puis les fruits rouges.",
      "Sucre légèrement si besoin.",
    ],
  },
  {
    id: "fromage-blanc-compote", slug: "fromage-blanc-compote", name: "Fromage blanc, compote & flocons", kind: "petit-dejeuner",
    description: "Riche en protéines, zéro cuisson, prêt en 2 minutes.", emoji: "🥛", hue: 50,
    prepMinutes: 2, difficulty: 1, equipment: [],
    ingredients: [ { id: "fromage-blanc", qty: 150 }, { id: "compote", qty: 100 }, { id: "flocons-avoine", qty: 25 } ],
    steps: [
      "Verse le fromage blanc dans un bol.",
      "Ajoute la compote par-dessus puis parsème de flocons d'avoine.",
    ],
  },
  {
    id: "bol-banane-compote", slug: "bol-banane-compote-cacahuete", name: "Bol banane, compote & cacahuète", kind: "petit-dejeuner",
    description: "Sans gluten, sans lactose et sans cuisson.", emoji: "🍌", hue: 52,
    prepMinutes: 3, difficulty: 1, equipment: [],
    ingredients: [ { id: "bananes", qty: 1 }, { id: "compote", qty: 100 }, { id: "beurre-cacahuete", qty: 15 } ],
    steps: [
      "Coupe la banane en rondelles dans un bol.",
      "Ajoute la compote et une cuillère de beurre de cacahuète par-dessus.",
    ],
  },
  {
    id: "riz-au-lait-soja", slug: "riz-au-lait-vegetal", name: "Riz au lait végétal (meal prep)", kind: "petit-dejeuner",
    description: "Un dessert-petit-déjeuner vegan et sans gluten, à préparer pour 3-4 matins.", emoji: "🍚", hue: 45,
    prepMinutes: 30, difficulty: 1, equipment: ["plaques"], mealPrep: true,
    ingredients: [ { id: "riz", qty: 40 }, { id: "boisson-soja", qty: 200 }, { id: "sucre", qty: 10 }, { id: "pommes", qty: 0.5 } ],
    steps: [
      "Porte la boisson soja à frémissement avec le sucre.",
      "Ajoute le riz et laisse cuire 25 minutes à feu très doux en remuant souvent.",
      "Laisse refroidir, répartis dans des pots et garde au frais jusqu'à 3 jours. Sers avec des dés de pomme.",
    ],
  },
  {
    id: "tartines-confiture", slug: "tartines-beurre-confiture", name: "Tartines beurre-confiture", kind: "petit-dejeuner",
    description: "Le classique, avec un fruit pour bien démarrer.", emoji: "🍞", hue: 25,
    prepMinutes: 3, difficulty: 1, equipment: [],
    ingredients: [ { id: "pain-mie", qty: 50 }, { id: "beurre", qty: 10 }, { id: "confiture", qty: 20 }, { id: "pommes", qty: 1 } ],
    steps: [
      "Tartine les deux tranches de pain de mie de beurre puis de confiture.",
      "Accompagne d'une pomme.",
    ],
  },
  {
    id: "tartines-cacahuete", slug: "tartines-beurre-cacahuete-banane", name: "Tartines beurre de cacahuète & banane", kind: "petit-dejeuner",
    description: "Énergie longue durée, 100 % végétal.", emoji: "🥜", hue: 35,
    prepMinutes: 3, difficulty: 1, equipment: [],
    ingredients: [ { id: "pain-mie", qty: 50 }, { id: "beurre-cacahuete", qty: 20 }, { id: "bananes", qty: 0.5 } ],
    steps: [
      "Tartine le pain de mie de beurre de cacahuète.",
      "Ajoute la demi-banane en rondelles par-dessus.",
    ],
  },
  {
    id: "oeufs-brouilles", slug: "oeufs-brouilles-tartine", name: "Œufs brouillés & tartine", kind: "petit-dejeuner",
    description: "Salé et protéiné, faisable à la poêle ou au micro-ondes.", emoji: "🍳", hue: 48,
    prepMinutes: 8, difficulty: 1, equipment: ["plaques", "micro-ondes"],
    ingredients: [ { id: "oeufs", qty: 2 }, { id: "pain-mie", qty: 50 }, { id: "beurre", qty: 5 }, { id: "sel", qty: 1 }, { id: "poivre", qty: 0.3, optional: true } ],
    steps: [
      "Bats les œufs avec une pincée de sel et de poivre.",
      "Poêle : fais fondre le beurre, verse les œufs et remue doucement 2-3 minutes. Micro-ondes : 40 s, mélange, puis 30 s.",
      "Sers avec les tranches de pain de mie, grillées si tu peux.",
    ],
  },
  {
    id: "pancakes", slug: "pancakes-maison", name: "Pancakes maison", kind: "petit-dejeuner",
    description: "Moelleux et très économiques. La pâte se garde 24 h au frais.", emoji: "🥞", hue: 32,
    prepMinutes: 20, difficulty: 2, equipment: ["plaques"],
    ingredients: [ { id: "farine", qty: 50 }, { id: "lait", qty: 70 }, { id: "oeufs", qty: 0.5 }, { id: "sucre", qty: 8 }, { id: "levure", qty: 2 }, { id: "huile", qty: 5 } ],
    steps: [
      "Mélange la farine, le sucre et la levure dans un saladier.",
      "Ajoute l'œuf battu puis le lait petit à petit en fouettant pour éviter les grumeaux.",
      "Huile légèrement une poêle chaude et verse une petite louche de pâte.",
      "Retourne quand des bulles apparaissent (1-2 minutes) et cuis encore 1 minute.",
    ],
  },
  {
    id: "pain-perdu", slug: "pain-perdu", name: "Pain perdu", kind: "petit-dejeuner",
    description: "Le meilleur moyen de sauver du pain de mie rassis.", emoji: "🍯", hue: 38,
    prepMinutes: 12, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "pain-mie", qty: 60 }, { id: "oeufs", qty: 1 }, { id: "lait", qty: 60 }, { id: "sucre", qty: 10 }, { id: "beurre", qty: 5 } ],
    steps: [
      "Bats l'œuf avec le lait et la moitié du sucre dans une assiette creuse.",
      "Trempe les tranches de pain de mie des deux côtés.",
      "Fais-les dorer 2 minutes par face dans le beurre chaud, puis saupoudre du reste de sucre.",
    ],
  },
  {
    id: "banana-bread", slug: "banana-bread", name: "Banana bread (meal prep)", kind: "petit-dejeuner",
    description: "Un cake à préparer une fois pour plusieurs petits-déjeuners.", emoji: "🍌", hue: 45,
    prepMinutes: 55, difficulty: 2, equipment: ["four", "air-fryer"], mealPrep: true,
    ingredients: [ { id: "farine", qty: 40 }, { id: "bananes", qty: 0.5 }, { id: "oeufs", qty: 0.33 }, { id: "sucre", qty: 12 }, { id: "huile", qty: 8 }, { id: "levure", qty: 2 } ],
    steps: [
      "Préchauffe le four à 180 °C (ou l'air fryer à 160 °C).",
      "Écrase les bananes bien mûres, ajoute les œufs, le sucre et l'huile.",
      "Incorpore la farine et la levure sans trop mélanger.",
      "Verse dans un moule huilé et cuis 40-45 minutes (30-35 minutes en air fryer). Vérifie avec la pointe d'un couteau.",
    ],
    tips: "Se garde 4 jours dans un torchon propre ou une boîte hermétique.",
  },

  {
    id: "crepes", slug: "crepes-maison", name: "Crêpes maison", kind: "petit-dejeuner",
    description: "La pâte se prépare en 5 minutes et se garde 2 jours au frais.", emoji: "🥞", hue: 38,
    prepMinutes: 20, difficulty: 2, equipment: ["plaques"],
    ingredients: [ { id: "farine", qty: 40 }, { id: "oeufs", qty: 0.5 }, { id: "lait", qty: 90 }, { id: "sucre", qty: 5 }, { id: "beurre", qty: 3 }, { id: "confiture", qty: 20 } ],
    steps: [
      "Fouette la farine, l'œuf, le sucre et la moitié du lait, puis ajoute le reste du lait petit à petit.",
      "Fais chauffer une poêle légèrement beurrée et verse une petite louche de pâte en tournant la poêle.",
      "Cuis 1 minute par face et garnis de confiture.",
    ],
    tips: "Double les quantités : la pâte se garde 2 jours au réfrigérateur dans une bouteille fermée.",
  },
  // ════════════════════════ PLATS : PÂTES ════════════════════════
  {
    id: "pates-sauce-tomate", slug: "pates-sauce-tomate-maison", name: "Pâtes sauce tomate maison", kind: "plat",
    description: "La base économique par excellence, avec une vraie sauce maison.", emoji: "🍝", hue: 5,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques", "micro-ondes"],
    ingredients: [ { id: "pates", qty: 110 }, { id: "tomates-concassees", qty: 130 }, { id: "oignon", qty: 30 }, { id: "ail", qty: 3, optional: true }, { id: "huile", qty: 5 }, { id: "herbes-provence", qty: 0.5, optional: true }, { id: "emmental", qty: 15, optional: true }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais cuire les pâtes dans une grande quantité d'eau salée (ou au micro-ondes dans un grand bol d'eau, en suivant le temps du paquet + 3 minutes).",
      "Pendant ce temps, fais revenir l'oignon et l'ail émincés dans l'huile 3 minutes.",
      "Ajoute les tomates concassées et les herbes, laisse mijoter 10 minutes.",
      "Mélange avec les pâtes égouttées et parsème d'emmental.",
    ],
  },
  {
    id: "pates-thon-tomate", slug: "pates-thon-tomate", name: "Pâtes au thon & tomate", kind: "plat",
    description: "Protéiné, rapide, avec des produits de placard.", emoji: "🐟", hue: 200,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques", "micro-ondes"],
    ingredients: [ { id: "pates", qty: 110 }, { id: "thon", qty: 52 }, { id: "tomates-concassees", qty: 130 }, { id: "oignon", qty: 30 }, { id: "huile", qty: 5 }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais cuire les pâtes dans l'eau salée.",
      "Fais revenir l'oignon émincé dans l'huile, ajoute les tomates et laisse réduire 8 minutes.",
      "Ajoute le thon émietté hors du feu, mélange avec les pâtes.",
    ],
  },
  {
    id: "pates-lardons-creme", slug: "pates-lardons-creme", name: "Pâtes lardons & crème", kind: "plat",
    description: "Le réconfort étudiant classique, en version légère.", emoji: "🥓", hue: 20,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "pates", qty: 110 }, { id: "lardons", qty: 50 }, { id: "creme", qty: 50 }, { id: "oignon", qty: 20 }, { id: "emmental", qty: 10, optional: true }, { id: "poivre", qty: 0.3, optional: true }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais cuire les pâtes dans l'eau salée.",
      "Fais dorer les lardons et l'oignon émincé à sec dans une poêle 5 minutes.",
      "Ajoute la crème, poivre et laisse chauffer 1 minute.",
      "Mélange avec les pâtes et l'emmental.",
    ],
  },
  {
    id: "pates-pesto-courgette", slug: "pates-pesto-courgette", name: "Pâtes pesto & courgette", kind: "plat",
    description: "Frais et coloré, prêt en 20 minutes.", emoji: "🥒", hue: 110,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "pates", qty: 110 }, { id: "pesto", qty: 30 }, { id: "courgettes", qty: 120 }, { id: "huile", qty: 5 }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais cuire les pâtes dans l'eau salée.",
      "Coupe la courgette en demi-rondelles et fais-la dorer 6-8 minutes dans l'huile.",
      "Mélange les pâtes égouttées avec le pesto et la courgette.",
    ],
  },
  {
    id: "one-pot-champignons", slug: "one-pot-pasta-champignons", name: "One pot pasta champignons", kind: "plat",
    description: "Tout cuit dans la même casserole : moins de vaisselle.", emoji: "🍄", hue: 30,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "pates", qty: 110 }, { id: "champignons", qty: 100 }, { id: "creme", qty: 40 }, { id: "oignon", qty: 30 }, { id: "ail", qty: 3, optional: true }, { id: "bouillon", qty: 0.25 }, { id: "huile", qty: 5 } ],
    steps: [
      "Fais revenir l'oignon, l'ail et les champignons émincés dans l'huile 4 minutes.",
      "Ajoute les pâtes, le bouillon émietté et de l'eau à hauteur (environ 300 ml par portion).",
      "Cuis à feu moyen en remuant jusqu'à absorption presque complète (10-12 minutes).",
      "Ajoute la crème hors du feu et mélange.",
    ],
  },
  {
    id: "bolognaise", slug: "spaghetti-bolognaise", name: "Spaghetti bolognaise", kind: "plat",
    description: "Une sauce généreuse à préparer en grande quantité.", emoji: "🍅", hue: 8,
    prepMinutes: 35, difficulty: 2, equipment: ["plaques"], mealPrep: true,
    ingredients: [ { id: "pates", qty: 110 }, { id: "boeuf-hache", qty: 80 }, { id: "tomates-concassees", qty: 130 }, { id: "oignon", qty: 30 }, { id: "carottes", qty: 40 }, { id: "ail", qty: 3, optional: true }, { id: "huile", qty: 5 }, { id: "herbes-provence", qty: 0.5, optional: true }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais revenir l'oignon, l'ail et la carotte râpée dans l'huile 4 minutes.",
      "Ajoute la viande hachée et fais-la dorer en l'émiettant.",
      "Verse les tomates concassées et les herbes, laisse mijoter 20 minutes à couvert.",
      "Fais cuire les pâtes et sers avec la sauce.",
    ],
    tips: "La sauce se garde 3 jours au frais et se congèle très bien.",
  },
  {
    id: "pates-sardines", slug: "pates-sardines-tomate-citron", name: "Pâtes sardines, tomate & citron", kind: "plat",
    description: "Une conserve de sardines, et tu as un plat riche en oméga-3.", emoji: "🍋", hue: 55,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "pates", qty: 110 }, { id: "sardines", qty: 65 }, { id: "tomates-concassees", qty: 130 }, { id: "ail", qty: 3, optional: true }, { id: "citron", qty: 0.25, optional: true }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais cuire les pâtes dans l'eau salée.",
      "Dans une poêle, fais chauffer l'ail émincé avec un peu d'huile des sardines, ajoute les tomates et laisse réduire 8 minutes.",
      "Ajoute les sardines en morceaux et le jus de citron, mélange avec les pâtes.",
    ],
  },
  {
    id: "pates-epinards-creme", slug: "pates-epinards-creme", name: "Pâtes épinards à la crème", kind: "plat",
    description: "Des légumes surgelés pour un plat vert et crémeux.", emoji: "🥬", hue: 130,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques", "micro-ondes"],
    ingredients: [ { id: "pates", qty: 110 }, { id: "epinards-surgeles", qty: 120 }, { id: "creme", qty: 40 }, { id: "ail", qty: 3, optional: true }, { id: "emmental", qty: 15 }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais cuire les pâtes dans l'eau salée.",
      "Fais décongeler les épinards à la poêle (ou 4 minutes au micro-ondes) avec l'ail émincé.",
      "Ajoute la crème et l'emmental, mélange avec les pâtes.",
    ],
  },
  {
    id: "gratin-pates-jambon", slug: "gratin-pates-jambon", name: "Gratin de pâtes au jambon", kind: "plat",
    description: "Gratiné et fondant, idéal pour finir un paquet de pâtes.", emoji: "🧀", hue: 42,
    prepMinutes: 35, difficulty: 1, equipment: ["four", "air-fryer"],
    ingredients: [ { id: "pates", qty: 100 }, { id: "jambon", qty: 40 }, { id: "creme", qty: 40 }, { id: "lait", qty: 50 }, { id: "emmental", qty: 25 }, { id: "sel", qty: 2 } ],
    steps: [
      "Préchauffe le four à 200 °C (air fryer : 180 °C).",
      "Fais cuire les pâtes 2 minutes de moins qu'indiqué et égoutte-les.",
      "Mélange avec le jambon en morceaux, la crème et le lait, verse dans un plat.",
      "Parsème d'emmental et enfourne 15 minutes (10 minutes en air fryer).",
    ],
  },

  // ════════════════════════ PLATS : RIZ, SEMOULE, LÉGUMINEUSES ════════════════════════
  {
    id: "dahl-lentilles", slug: "dahl-lentilles-corail-coco", name: "Dahl de lentilles corail au coco", kind: "plat",
    description: "Le plat végétal le plus économique et rassasiant de la liste.", emoji: "🍛", hue: 28,
    prepMinutes: 30, difficulty: 1, equipment: ["plaques"], mealPrep: true,
    ingredients: [ { id: "lentilles-corail", qty: 70 }, { id: "lait-coco", qty: 80 }, { id: "tomates-concassees", qty: 100 }, { id: "oignon", qty: 40 }, { id: "ail", qty: 3, optional: true }, { id: "curry", qty: 2 }, { id: "riz", qty: 70 }, { id: "huile", qty: 5 }, { id: "sel", qty: 2 } ],
    steps: [
      "Rince les lentilles. Lance la cuisson du riz.",
      "Fais revenir l'oignon et l'ail émincés dans l'huile avec le curry 2 minutes.",
      "Ajoute les lentilles, les tomates, le lait de coco et 150 ml d'eau par portion.",
      "Laisse mijoter 15-20 minutes en remuant, jusqu'à ce que les lentilles soient fondantes. Sers avec le riz.",
    ],
    tips: "Encore meilleur réchauffé le lendemain.",
  },
  {
    id: "chili-sin-carne", slug: "chili-sin-carne", name: "Chili sin carne", kind: "plat",
    description: "Haricots rouges, maïs et épices : un chili végétal à partager.", emoji: "🌶️", hue: 0,
    prepMinutes: 35, difficulty: 1, equipment: ["plaques"], mealPrep: true,
    ingredients: [ { id: "haricots-rouges", qty: 120 }, { id: "mais", qty: 50 }, { id: "tomates-concassees", qty: 130 }, { id: "oignon", qty: 40 }, { id: "poivrons", qty: 50 }, { id: "cumin", qty: 1.5 }, { id: "paprika", qty: 1.5, optional: true }, { id: "riz", qty: 70 }, { id: "huile", qty: 5 }, { id: "sel", qty: 2 } ],
    steps: [
      "Lance la cuisson du riz.",
      "Fais revenir l'oignon et le poivron en dés dans l'huile 5 minutes avec les épices.",
      "Ajoute les tomates, les haricots rouges et le maïs égouttés.",
      "Laisse mijoter 20 minutes et sers avec le riz.",
    ],
  },
  {
    id: "chili-con-carne", slug: "chili-con-carne", name: "Chili con carne", kind: "plat",
    description: "Le grand classique à cuisiner une fois pour plusieurs repas.", emoji: "🫘", hue: 12,
    prepMinutes: 40, difficulty: 2, equipment: ["plaques"], mealPrep: true,
    ingredients: [ { id: "boeuf-hache", qty: 80 }, { id: "haricots-rouges", qty: 80 }, { id: "tomates-concassees", qty: 130 }, { id: "oignon", qty: 40 }, { id: "cumin", qty: 1.5 }, { id: "paprika", qty: 1.5, optional: true }, { id: "riz", qty: 70 }, { id: "huile", qty: 5 }, { id: "sel", qty: 2 } ],
    steps: [
      "Lance la cuisson du riz.",
      "Fais revenir l'oignon dans l'huile, ajoute la viande et fais-la dorer avec les épices.",
      "Ajoute les tomates et les haricots rouges égouttés.",
      "Laisse mijoter 25 minutes à feu doux et sers avec le riz.",
    ],
  },
  {
    id: "riz-cantonais", slug: "riz-cantonais", name: "Riz cantonais", kind: "plat",
    description: "Parfait pour utiliser un reste de riz de la veille.", emoji: "🍚", hue: 50,
    prepMinutes: 25, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "riz", qty: 80 }, { id: "oeufs", qty: 1 }, { id: "petits-pois", qty: 50 }, { id: "jambon", qty: 30 }, { id: "oignon", qty: 20 }, { id: "sauce-soja", qty: 10 }, { id: "huile", qty: 10 } ],
    steps: [
      "Fais cuire le riz (ou utilise un reste de riz froid, encore mieux).",
      "Fais une omelette fine dans un peu d'huile, puis coupe-la en lanières.",
      "Fais sauter l'oignon, les petits pois et le jambon en dés 4 minutes.",
      "Ajoute le riz et la sauce soja, fais sauter 3 minutes puis l'omelette.",
    ],
  },
  {
    id: "riz-saute-legumes", slug: "riz-saute-legumes-oeuf", name: "Riz sauté aux légumes & œuf", kind: "plat",
    description: "Une poêlée surgelée, un œuf, du riz : dîner prêt.", emoji: "🥢", hue: 60,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "riz", qty: 80 }, { id: "oeufs", qty: 1 }, { id: "poelee-legumes", qty: 150 }, { id: "sauce-soja", qty: 10 }, { id: "huile", qty: 10 } ],
    steps: [
      "Fais cuire le riz.",
      "Fais sauter la poêlée de légumes dans l'huile 6-8 minutes.",
      "Pousse les légumes sur le côté, casse l'œuf et brouille-le.",
      "Ajoute le riz et la sauce soja, mélange 2 minutes.",
    ],
  },
  {
    id: "curry-pois-chiches", slug: "curry-pois-chiches-epinards", name: "Curry pois chiches & épinards", kind: "plat",
    description: "Doux, crémeux et 100 % végétal.", emoji: "🥘", hue: 35,
    prepMinutes: 30, difficulty: 1, equipment: ["plaques"], mealPrep: true,
    ingredients: [ { id: "pois-chiches", qty: 130 }, { id: "epinards-surgeles", qty: 120 }, { id: "lait-coco", qty: 60 }, { id: "tomates-concassees", qty: 80 }, { id: "oignon", qty: 40 }, { id: "curry", qty: 2 }, { id: "riz", qty: 70 }, { id: "huile", qty: 5 }, { id: "sel", qty: 2 } ],
    steps: [
      "Lance la cuisson du riz.",
      "Fais revenir l'oignon dans l'huile avec le curry 3 minutes.",
      "Ajoute les tomates, le lait de coco, les épinards et les pois chiches égouttés.",
      "Laisse mijoter 15 minutes et sers avec le riz.",
    ],
  },
  {
    id: "curry-poulet-coco", slug: "curry-poulet-coco", name: "Curry de poulet au coco", kind: "plat",
    description: "Un curry doux et rapide, avec du riz.", emoji: "🍗", hue: 40,
    prepMinutes: 25, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "poulet-filet", qty: 100 }, { id: "lait-coco", qty: 60 }, { id: "tomates-concassees", qty: 60 }, { id: "oignon", qty: 30 }, { id: "curry", qty: 2 }, { id: "riz", qty: 70 }, { id: "huile", qty: 5 }, { id: "sel", qty: 2 } ],
    steps: [
      "Lance la cuisson du riz.",
      "Fais dorer le poulet en dés et l'oignon dans l'huile 5 minutes.",
      "Ajoute le curry, les tomates et le lait de coco, laisse mijoter 10 minutes.",
      "Sers avec le riz.",
    ],
  },
  {
    id: "salade-riz-thon", slug: "salade-riz-thon-mais", name: "Salade de riz, thon & maïs", kind: "plat",
    description: "La lunchbox idéale, se garde 2 jours au frais.", emoji: "🥗", hue: 75,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques", "micro-ondes"], cold: true, mealPrep: true,
    ingredients: [ { id: "riz", qty: 70 }, { id: "thon", qty: 52 }, { id: "mais", qty: 50 }, { id: "tomates", qty: 80 }, { id: "huile", qty: 10 }, { id: "moutarde", qty: 5, optional: true }, { id: "sel", qty: 1 } ],
    steps: [
      "Fais cuire le riz, rince-le à l'eau froide et égoutte.",
      "Prépare une vinaigrette avec l'huile, la moutarde, du sel et un filet d'eau.",
      "Mélange le riz, le thon émietté, le maïs et les tomates en dés avec la vinaigrette.",
    ],
  },
  {
    id: "salade-lentilles", slug: "salade-lentilles-oeuf", name: "Salade de lentilles & œuf dur", kind: "plat",
    description: "Complète et économique, se prépare à l'avance.", emoji: "🥚", hue: 90,
    prepMinutes: 30, difficulty: 1, equipment: ["plaques"], cold: true, mealPrep: true,
    ingredients: [ { id: "lentilles-vertes", qty: 70 }, { id: "carottes", qty: 50 }, { id: "oignon", qty: 15 }, { id: "oeufs", qty: 1 }, { id: "moutarde", qty: 5 }, { id: "huile", qty: 10 }, { id: "sel", qty: 1 } ],
    steps: [
      "Fais cuire les lentilles 20-25 minutes dans l'eau non salée, puis égoutte.",
      "Fais cuire l'œuf 10 minutes dans l'eau bouillante, refroidis-le et écale-le.",
      "Mélange les lentilles avec la carotte râpée, l'oignon émincé et une vinaigrette moutarde-huile.",
      "Ajoute l'œuf dur coupé en quartiers.",
    ],
  },
  {
    id: "taboule", slug: "taboule-pois-chiches", name: "Taboulé aux pois chiches", kind: "plat",
    description: "Frais, vegan, idéal en lunchbox.", emoji: "🌿", hue: 100,
    prepMinutes: 15, difficulty: 1, equipment: ["micro-ondes", "plaques"], cold: true, mealPrep: true,
    ingredients: [ { id: "semoule", qty: 70 }, { id: "pois-chiches", qty: 60 }, { id: "tomates", qty: 80 }, { id: "concombre", qty: 60 }, { id: "oignon", qty: 15 }, { id: "citron", qty: 0.25, optional: true }, { id: "huile", qty: 10 }, { id: "sel", qty: 1 } ],
    steps: [
      "Verse la semoule dans un saladier, couvre du même volume d'eau bouillante salée (bouilloire, casserole ou micro-ondes) et laisse gonfler 5 minutes.",
      "Égraine à la fourchette avec l'huile et le jus de citron.",
      "Ajoute les tomates, le concombre, l'oignon en petits dés et les pois chiches égouttés. Réserve au frais.",
    ],
  },
  {
    id: "couscous-poulet", slug: "couscous-express-poulet-legumes", name: "Couscous express poulet & légumes", kind: "plat",
    description: "Toutes les saveurs du couscous, en 30 minutes.", emoji: "🍲", hue: 30,
    prepMinutes: 30, difficulty: 2, equipment: ["plaques"],
    ingredients: [ { id: "semoule", qty: 70 }, { id: "poulet-filet", qty: 70 }, { id: "carottes", qty: 60 }, { id: "courgettes", qty: 80 }, { id: "pois-chiches", qty: 50 }, { id: "bouillon", qty: 0.5 }, { id: "cumin", qty: 1, optional: true }, { id: "huile", qty: 5 } ],
    steps: [
      "Fais dorer le poulet en dés dans l'huile avec le cumin.",
      "Ajoute carottes et courgettes en morceaux, les pois chiches, le bouillon et 250 ml d'eau par portion. Laisse mijoter 15 minutes.",
      "Prépare la semoule avec un volume égal d'eau bouillante, laisse gonfler 5 minutes.",
      "Sers la semoule arrosée du bouillon, avec les légumes et le poulet.",
    ],
  },
  {
    id: "ratatouille-semoule", slug: "ratatouille-rapide-semoule", name: "Ratatouille rapide & semoule", kind: "plat",
    description: "Les légumes du soleil en version express.", emoji: "🫑", hue: 15,
    prepMinutes: 35, difficulty: 1, equipment: ["plaques"], mealPrep: true,
    ingredients: [ { id: "courgettes", qty: 120 }, { id: "poivrons", qty: 60 }, { id: "tomates-concassees", qty: 100 }, { id: "oignon", qty: 40 }, { id: "ail", qty: 3, optional: true }, { id: "herbes-provence", qty: 0.5, optional: true }, { id: "huile", qty: 10 }, { id: "semoule", qty: 60 }, { id: "pois-chiches", qty: 60 }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais revenir l'oignon et l'ail dans l'huile, ajoute la courgette et le poivron en dés.",
      "Après 5 minutes, ajoute les tomates, les pois chiches et les herbes. Laisse mijoter 20 minutes.",
      "Prépare la semoule avec un volume égal d'eau bouillante salée et sers avec la ratatouille.",
    ],
  },
  {
    id: "risotto-champignons", slug: "risotto-champignons", name: "Risotto aux champignons", kind: "plat",
    description: "Crémeux sans crème, avec du riz long.", emoji: "🍄", hue: 35,
    prepMinutes: 30, difficulty: 2, equipment: ["plaques"],
    ingredients: [ { id: "riz", qty: 80 }, { id: "champignons", qty: 100 }, { id: "oignon", qty: 30 }, { id: "bouillon", qty: 0.5 }, { id: "emmental", qty: 20 }, { id: "huile", qty: 5 } ],
    steps: [
      "Dissous le bouillon dans 300 ml d'eau chaude par portion.",
      "Fais revenir l'oignon et les champignons émincés dans l'huile, ajoute le riz et nacre-le 2 minutes.",
      "Verse le bouillon louche par louche en remuant, à chaque fois qu'il est absorbé (18-20 minutes).",
      "Hors du feu, ajoute l'emmental et mélange.",
    ],
  },
  {
    id: "lentilles-lardons", slug: "lentilles-lardons-carottes", name: "Lentilles aux lardons & carottes", kind: "plat",
    description: "Un plat mijoté de bistrot, à petit prix.", emoji: "🥕", hue: 25,
    prepMinutes: 40, difficulty: 1, equipment: ["plaques"], mealPrep: true,
    ingredients: [ { id: "lentilles-vertes", qty: 70 }, { id: "lardons", qty: 40 }, { id: "carottes", qty: 80 }, { id: "oignon", qty: 30 }, { id: "bouillon", qty: 0.5 } ],
    steps: [
      "Fais dorer les lardons et l'oignon dans une casserole.",
      "Ajoute les carottes en rondelles, les lentilles rincées, le bouillon et 3 fois leur volume d'eau.",
      "Laisse mijoter 25-30 minutes jusqu'à ce que les lentilles soient tendres.",
    ],
  },

  // ════════════════════════ PLATS : ŒUFS, POMMES DE TERRE ════════════════════════
  {
    id: "tortilla-espagnole", slug: "tortilla-espagnole", name: "Tortilla espagnole", kind: "plat",
    description: "Une omelette épaisse aux pommes de terre, chaude ou froide.", emoji: "🥔", hue: 45,
    prepMinutes: 35, difficulty: 2, equipment: ["plaques"],
    ingredients: [ { id: "oeufs", qty: 2 }, { id: "pommes-de-terre", qty: 200 }, { id: "oignon", qty: 40 }, { id: "huile", qty: 15 }, { id: "sel", qty: 2 } ],
    steps: [
      "Coupe les pommes de terre en fines rondelles et l'oignon en lamelles.",
      "Fais-les cuire à feu moyen dans l'huile 15-20 minutes, à couvert, en remuant.",
      "Bats les œufs avec le sel, ajoute les pommes de terre et remets dans la poêle.",
      "Cuis 5 minutes à feu doux, retourne à l'aide d'une assiette et cuis encore 3 minutes.",
    ],
  },
  {
    id: "omelette-champignons", slug: "omelette-champignons-fromage", name: "Omelette champignons & fromage", kind: "plat",
    description: "Le dîner express quand le frigo est presque vide.", emoji: "🍳", hue: 50,
    prepMinutes: 15, difficulty: 1, equipment: ["plaques", "micro-ondes"],
    ingredients: [ { id: "oeufs", qty: 2 }, { id: "champignons", qty: 80 }, { id: "emmental", qty: 20 }, { id: "beurre", qty: 5 }, { id: "pain-mie", qty: 50 }, { id: "sel", qty: 1 } ],
    steps: [
      "Fais revenir les champignons émincés dans le beurre 5 minutes.",
      "Bats les œufs avec le sel, verse sur les champignons et cuis à feu doux. Au micro-ondes : 1 min 30 dans un bol beurré, en mélangeant à mi-cuisson.",
      "Parsème d'emmental, plie l'omelette et sers avec le pain.",
    ],
  },
  {
    id: "shakshuka", slug: "shakshuka", name: "Shakshuka (œufs à la tomate)", kind: "plat",
    description: "Des œufs pochés dans une sauce tomate-poivron épicée.", emoji: "🍅", hue: 4,
    prepMinutes: 25, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "oeufs", qty: 2 }, { id: "tomates-concassees", qty: 200 }, { id: "poivrons", qty: 60 }, { id: "oignon", qty: 40 }, { id: "cumin", qty: 1, optional: true }, { id: "paprika", qty: 1 }, { id: "huile", qty: 5 }, { id: "pain-mie", qty: 50 }, { id: "sel", qty: 1 } ],
    steps: [
      "Fais revenir l'oignon et le poivron en lamelles dans l'huile 6 minutes avec les épices.",
      "Ajoute les tomates et laisse réduire 8 minutes.",
      "Creuse des puits, casse les œufs dedans, couvre et cuis 5-6 minutes.",
      "Sers avec le pain pour saucer.",
    ],
  },
  {
    id: "poulet-pdt-four", slug: "poulet-roti-pommes-de-terre", name: "Poulet rôti & pommes de terre", kind: "plat",
    description: "Le repas du dimanche, sans se ruiner.", emoji: "🍗", hue: 30,
    prepMinutes: 50, difficulty: 1, equipment: ["four", "air-fryer"],
    ingredients: [ { id: "poulet-cuisses", qty: 200 }, { id: "pommes-de-terre", qty: 250 }, { id: "huile", qty: 10 }, { id: "herbes-provence", qty: 1, optional: true }, { id: "paprika", qty: 1, optional: true }, { id: "sel", qty: 2 } ],
    steps: [
      "Préchauffe le four à 200 °C (air fryer : 190 °C).",
      "Coupe les pommes de terre en quartiers et mélange-les avec l'huile, les herbes, le paprika et le sel.",
      "Dispose le poulet et les pommes de terre sur une plaque.",
      "Enfourne 40-45 minutes (25-30 minutes en air fryer), en retournant à mi-cuisson.",
    ],
  },
  {
    id: "gratin-dauphinois", slug: "gratin-dauphinois-simple", name: "Gratin dauphinois simplifié", kind: "plat",
    description: "Fondant et doré, avec seulement 5 ingrédients.", emoji: "🥘", hue: 40,
    prepMinutes: 60, difficulty: 1, equipment: ["four"],
    ingredients: [ { id: "pommes-de-terre", qty: 300 }, { id: "lait", qty: 120 }, { id: "creme", qty: 40 }, { id: "emmental", qty: 20 }, { id: "ail", qty: 2, optional: true }, { id: "sel", qty: 2 } ],
    steps: [
      "Préchauffe le four à 180 °C.",
      "Épluche et coupe les pommes de terre en fines rondelles.",
      "Fais-les précuire 10 minutes dans le lait avec l'ail et le sel, à feu doux.",
      "Verse dans un plat avec la crème, parsème d'emmental et enfourne 40 minutes.",
    ],
  },
  {
    id: "hachis-parmentier", slug: "hachis-parmentier", name: "Hachis parmentier", kind: "plat",
    description: "Purée maison et viande hachée : un plat familial à préparer à l'avance.", emoji: "🥧", hue: 32,
    prepMinutes: 60, difficulty: 2, equipment: ["four", "air-fryer"], mealPrep: true,
    ingredients: [ { id: "boeuf-hache", qty: 80 }, { id: "pommes-de-terre", qty: 250 }, { id: "lait", qty: 50 }, { id: "beurre", qty: 10 }, { id: "oignon", qty: 30 }, { id: "emmental", qty: 15 }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais cuire les pommes de terre épluchées 20 minutes dans l'eau salée, puis écrase-les avec le lait et le beurre.",
      "Fais revenir l'oignon et la viande hachée 6 minutes.",
      "Dans un plat, étale la viande puis la purée, parsème d'emmental.",
      "Fais gratiner 20 minutes à 200 °C (15 minutes en air fryer).",
    ],
  },
  {
    id: "poelee-pdt-lardons", slug: "poelee-pommes-de-terre-lardons", name: "Poêlée pommes de terre & lardons", kind: "plat",
    description: "Croustillante, avec seulement 4 ingrédients.", emoji: "🍳", hue: 35,
    prepMinutes: 30, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "pommes-de-terre", qty: 250 }, { id: "lardons", qty: 50 }, { id: "oignon", qty: 40 }, { id: "huile", qty: 10 }, { id: "sel", qty: 1 } ],
    steps: [
      "Coupe les pommes de terre en petits cubes.",
      "Fais-les cuire dans l'huile à feu moyen, à couvert, 15 minutes en remuant.",
      "Ajoute les lardons et l'oignon émincé, poursuis 10 minutes à découvert jusqu'à ce que ce soit doré.",
    ],
  },
  {
    id: "pdt-garnie-thon", slug: "pomme-de-terre-garnie-micro-ondes", name: "Pomme de terre garnie au micro-ondes", kind: "plat",
    description: "Cuite en 8 minutes au micro-ondes, garnie thon-fromage blanc.", emoji: "🥔", hue: 38,
    prepMinutes: 15, difficulty: 1, equipment: ["micro-ondes", "four", "air-fryer"],
    ingredients: [ { id: "pommes-de-terre", qty: 300 }, { id: "thon", qty: 52 }, { id: "fromage-blanc", qty: 60 }, { id: "mais", qty: 30 }, { id: "sel", qty: 1 }, { id: "poivre", qty: 0.3, optional: true } ],
    steps: [
      "Lave la pomme de terre, pique-la plusieurs fois à la fourchette.",
      "Cuis-la 7-9 minutes au micro-ondes en la retournant à mi-cuisson (ou 45 minutes au four à 200 °C).",
      "Mélange le thon, le fromage blanc, le maïs, le sel et le poivre.",
      "Ouvre la pomme de terre en deux et garnis-la.",
    ],
  },
  {
    id: "veloute-carottes", slug: "veloute-carottes-pommes-de-terre", name: "Velouté carottes & pommes de terre", kind: "plat",
    description: "Une soupe douce et économique, se congèle très bien.", emoji: "🥣", hue: 28,
    prepMinutes: 30, difficulty: 1, equipment: ["plaques"], mealPrep: true,
    ingredients: [ { id: "carottes", qty: 150 }, { id: "pommes-de-terre", qty: 100 }, { id: "oignon", qty: 30 }, { id: "bouillon", qty: 0.5 }, { id: "creme", qty: 20 }, { id: "emmental", qty: 20 }, { id: "pain-mie", qty: 50 } ],
    steps: [
      "Épluche et coupe les carottes, les pommes de terre et l'oignon en morceaux.",
      "Couvre d'eau avec le bouillon et laisse cuire 20 minutes.",
      "Écrase finement au presse-purée ou mixe si tu as un mixeur, ajoute la crème.",
      "Sers avec des tartines de pain parsemées d'emmental.",
    ],
  },
  {
    id: "soupe-lentilles", slug: "soupe-lentilles-corail-carotte", name: "Soupe lentilles corail & carotte", kind: "plat",
    description: "Une soupe-repas protéinée, prête en 30 minutes.", emoji: "🍜", hue: 20,
    prepMinutes: 30, difficulty: 1, equipment: ["plaques"], mealPrep: true,
    ingredients: [ { id: "lentilles-corail", qty: 60 }, { id: "carottes", qty: 100 }, { id: "oignon", qty: 40 }, { id: "bouillon", qty: 0.5 }, { id: "lait-coco", qty: 30 }, { id: "cumin", qty: 1, optional: true }, { id: "huile", qty: 5 }, { id: "pain-mie", qty: 40 } ],
    steps: [
      "Fais revenir l'oignon dans l'huile avec le cumin.",
      "Ajoute les carottes en rondelles, les lentilles rincées, le bouillon et 350 ml d'eau par portion.",
      "Laisse cuire 20 minutes : les lentilles se défont toutes seules.",
      "Ajoute le lait de coco, écrase ou mixe, et sers avec du pain.",
    ],
  },

  // ════════════════════════ PLATS : FOUR / AIR FRYER ════════════════════════
  {
    id: "quiche-sans-pate", slug: "quiche-sans-pate-lardons", name: "Quiche sans pâte aux lardons", kind: "plat",
    description: "Tous les goûts de la quiche lorraine, sans étaler de pâte.", emoji: "🥧", hue: 44,
    prepMinutes: 40, difficulty: 1, equipment: ["four", "air-fryer"],
    ingredients: [ { id: "oeufs", qty: 1.5 }, { id: "lait", qty: 100 }, { id: "farine", qty: 25 }, { id: "lardons", qty: 40 }, { id: "emmental", qty: 20 }, { id: "poivre", qty: 0.3, optional: true } ],
    steps: [
      "Préchauffe le four à 180 °C (air fryer : 170 °C).",
      "Fouette les œufs avec la farine puis le lait.",
      "Ajoute les lardons et l'emmental, poivre, et verse dans un moule huilé.",
      "Enfourne 30 minutes (20-25 minutes en air fryer).",
    ],
  },
  {
    id: "pizza-tortilla", slug: "pizza-tortilla", name: "Pizza tortilla jambon-champignons", kind: "plat",
    description: "Une tortilla en guise de pâte : pizza croustillante en 15 minutes.", emoji: "🍕", hue: 10,
    prepMinutes: 15, difficulty: 1, equipment: ["four", "air-fryer"],
    ingredients: [ { id: "tortillas", qty: 1.5 }, { id: "concentre-tomate", qty: 20 }, { id: "mozzarella", qty: 60 }, { id: "jambon", qty: 30 }, { id: "champignons", qty: 40 }, { id: "herbes-provence", qty: 0.5, optional: true } ],
    steps: [
      "Préchauffe le four à 220 °C (air fryer : 200 °C).",
      "Étale le concentré de tomate détendu d'un peu d'eau sur les tortillas.",
      "Garnis de jambon, de champignons émincés et de mozzarella, saupoudre d'herbes.",
      "Enfourne 8-10 minutes (6 minutes en air fryer).",
    ],
  },
  {
    id: "pizza-tortilla-vege", slug: "pizza-tortilla-vegetarienne", name: "Pizza tortilla végétarienne", kind: "plat",
    description: "Tomate, poivron, champignons et mozzarella.", emoji: "🍕", hue: 100,
    prepMinutes: 15, difficulty: 1, equipment: ["four", "air-fryer"],
    ingredients: [ { id: "tortillas", qty: 1.5 }, { id: "concentre-tomate", qty: 20 }, { id: "mozzarella", qty: 60 }, { id: "poivrons", qty: 40 }, { id: "champignons", qty: 40 }, { id: "herbes-provence", qty: 0.5, optional: true } ],
    steps: [
      "Préchauffe le four à 220 °C (air fryer : 200 °C).",
      "Étale le concentré de tomate détendu d'un peu d'eau sur les tortillas.",
      "Garnis de poivron en lamelles, de champignons et de mozzarella.",
      "Enfourne 8-10 minutes (6 minutes en air fryer).",
    ],
  },
  {
    id: "poisson-four-riz", slug: "poisson-blanc-citron-riz", name: "Poisson blanc au citron & riz", kind: "plat",
    description: "Léger et simple, avec du poisson surgelé.", emoji: "🐠", hue: 195,
    prepMinutes: 25, difficulty: 1, equipment: ["four", "air-fryer", "plaques"],
    ingredients: [ { id: "poisson-blanc", qty: 150 }, { id: "riz", qty: 70 }, { id: "haricots-verts", qty: 100 }, { id: "citron", qty: 0.25, optional: true }, { id: "huile", qty: 5 }, { id: "herbes-provence", qty: 0.5, optional: true }, { id: "sel", qty: 1 } ],
    steps: [
      "Lance la cuisson du riz et des haricots verts (à l'eau ou à la vapeur).",
      "Dispose le poisson dans un plat, arrose d'huile et de jus de citron, saupoudre d'herbes et de sel.",
      "Cuis 15-18 minutes au four à 200 °C (12 minutes en air fryer), ou 6 minutes par face à la poêle à couvert.",
    ],
  },
  {
    id: "legumes-rotis-pois-chiches", slug: "legumes-rotis-pois-chiches", name: "Légumes rôtis & pois chiches", kind: "plat",
    description: "Une plaque, des épices, et le four fait le travail.", emoji: "🥕", hue: 22,
    prepMinutes: 40, difficulty: 1, equipment: ["four", "air-fryer"],
    ingredients: [ { id: "pommes-de-terre", qty: 150 }, { id: "carottes", qty: 100 }, { id: "pois-chiches", qty: 100 }, { id: "huile", qty: 10 }, { id: "paprika", qty: 1.5 }, { id: "cumin", qty: 1, optional: true }, { id: "sel", qty: 1 } ],
    steps: [
      "Préchauffe le four à 200 °C (air fryer : 190 °C).",
      "Coupe pommes de terre et carottes en bâtonnets, ajoute les pois chiches égouttés.",
      "Mélange avec l'huile, les épices et le sel, étale sur une plaque.",
      "Enfourne 30 minutes (20 minutes en air fryer) en remuant à mi-cuisson.",
    ],
  },
  {
    id: "tofu-croustillant", slug: "tofu-croustillant-riz", name: "Tofu croustillant, riz & haricots verts", kind: "plat",
    description: "Tofu doré à l'air fryer ou au four, sauce soja.", emoji: "🧈", hue: 55,
    prepMinutes: 30, difficulty: 2, equipment: ["air-fryer", "four"],
    ingredients: [ { id: "tofu", qty: 120 }, { id: "riz", qty: 70 }, { id: "haricots-verts", qty: 100 }, { id: "sauce-soja", qty: 15 }, { id: "farine", qty: 10 }, { id: "huile", qty: 5 } ],
    steps: [
      "Égoutte le tofu, presse-le dans du papier absorbant et coupe-le en cubes.",
      "Mélange-le avec la sauce soja, l'huile puis la farine.",
      "Cuis 15 minutes en air fryer à 200 °C (25 minutes au four à 210 °C) en secouant à mi-cuisson.",
      "Pendant ce temps, fais cuire le riz et les haricots verts.",
    ],
  },
  {
    id: "croque-monsieur", slug: "croque-monsieur", name: "Croque-monsieur", kind: "plat",
    description: "Doré au four, à l'air fryer ou à la poêle.", emoji: "🥪", hue: 36,
    prepMinutes: 15, difficulty: 1, equipment: ["four", "air-fryer", "plaques"],
    ingredients: [ { id: "pain-mie", qty: 100 }, { id: "jambon", qty: 40 }, { id: "emmental", qty: 30 }, { id: "beurre", qty: 8 }, { id: "tomates", qty: 80 } ],
    steps: [
      "Beurre l'extérieur des tranches de pain de mie.",
      "Garnis de jambon et d'emmental, referme.",
      "Cuis 10 minutes au four à 200 °C, 6 minutes en air fryer, ou 3 minutes par face à la poêle.",
      "Sers avec la tomate en salade.",
    ],
  },
  {
    id: "croque-vege", slug: "croque-tomate-mozzarella", name: "Croque tomate-mozzarella", kind: "plat",
    description: "La version végétarienne et fondante du croque.", emoji: "🧀", hue: 8,
    prepMinutes: 15, difficulty: 1, equipment: ["four", "air-fryer", "plaques"],
    ingredients: [ { id: "pain-mie", qty: 100 }, { id: "mozzarella", qty: 60 }, { id: "tomates", qty: 80 }, { id: "beurre", qty: 8 }, { id: "herbes-provence", qty: 0.5, optional: true } ],
    steps: [
      "Beurre l'extérieur des tranches de pain de mie.",
      "Garnis de rondelles de tomate et de mozzarella, saupoudre d'herbes, referme.",
      "Cuis 10 minutes au four à 200 °C, 6 minutes en air fryer, ou 3 minutes par face à la poêle.",
    ],
  },

  // ════════════════════════ PLATS : WOK & TORTILLAS ════════════════════════
  {
    id: "wok-nouilles-poulet", slug: "wok-nouilles-poulet-legumes", name: "Wok de nouilles au poulet", kind: "plat",
    description: "Nouilles sautées, légumes et poulet en 20 minutes.", emoji: "🍜", hue: 25,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "nouilles", qty: 80 }, { id: "poulet-filet", qty: 80 }, { id: "poelee-legumes", qty: 120 }, { id: "sauce-soja", qty: 15 }, { id: "huile", qty: 10 } ],
    steps: [
      "Fais cuire les nouilles selon le paquet, égoutte-les.",
      "Fais dorer le poulet en lanières dans l'huile très chaude 4 minutes.",
      "Ajoute la poêlée de légumes et fais sauter 6 minutes.",
      "Ajoute les nouilles et la sauce soja, mélange 2 minutes.",
    ],
  },
  {
    id: "wok-nouilles-tofu", slug: "wok-nouilles-tofu", name: "Wok de nouilles au tofu", kind: "plat",
    description: "La version végétale du wok, tout aussi rapide.", emoji: "🥡", hue: 70,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "nouilles", qty: 80 }, { id: "tofu", qty: 100 }, { id: "poelee-legumes", qty: 120 }, { id: "sauce-soja", qty: 15 }, { id: "huile", qty: 10 } ],
    steps: [
      "Fais cuire les nouilles selon le paquet, égoutte-les.",
      "Fais dorer le tofu en cubes dans l'huile très chaude 5 minutes.",
      "Ajoute la poêlée de légumes et fais sauter 6 minutes.",
      "Ajoute les nouilles et la sauce soja, mélange 2 minutes.",
    ],
  },
  {
    id: "nouilles-oeuf-micro", slug: "bol-nouilles-oeuf-legumes", name: "Bol de nouilles, œuf & légumes", kind: "plat",
    description: "Faisable entièrement au micro-ondes.", emoji: "🍲", hue: 45,
    prepMinutes: 12, difficulty: 1, equipment: ["micro-ondes", "plaques"],
    ingredients: [ { id: "nouilles", qty: 80 }, { id: "oeufs", qty: 1 }, { id: "poelee-legumes", qty: 120 }, { id: "sauce-soja", qty: 15 }, { id: "huile", qty: 5 } ],
    steps: [
      "Dans un grand bol, couvre les nouilles et les légumes d'eau bouillante (ou d'eau puis 4 minutes au micro-ondes).",
      "Égoutte, ajoute l'œuf battu et la sauce soja, mélange.",
      "Remets 1 minute au micro-ondes (ou 2 minutes à la poêle) jusqu'à ce que l'œuf soit pris.",
    ],
  },
  {
    id: "wraps-poulet", slug: "wraps-poulet-poivron", name: "Wraps poulet & poivron", kind: "plat",
    description: "Des wraps garnis, sauce yaourt maison.", emoji: "🌯", hue: 30,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "tortillas", qty: 2 }, { id: "poulet-filet", qty: 80 }, { id: "poivrons", qty: 40 }, { id: "oignon", qty: 20 }, { id: "yaourt", qty: 0.5 }, { id: "paprika", qty: 1, optional: true }, { id: "huile", qty: 5 }, { id: "sel", qty: 1 } ],
    steps: [
      "Fais sauter le poulet en lanières, le poivron et l'oignon dans l'huile avec le paprika 8 minutes.",
      "Mélange le yaourt avec une pincée de sel pour la sauce.",
      "Garnis les tortillas tiédies, ajoute la sauce et roule.",
    ],
  },
  {
    id: "burritos-vege", slug: "burritos-haricots-rouges-mais", name: "Burritos haricots rouges & maïs", kind: "plat",
    description: "Végétarien, prêt en 10 minutes au micro-ondes.", emoji: "🌯", hue: 15,
    prepMinutes: 10, difficulty: 1, equipment: ["micro-ondes", "plaques"],
    ingredients: [ { id: "tortillas", qty: 2 }, { id: "haricots-rouges", qty: 80 }, { id: "mais", qty: 40 }, { id: "tomates", qty: 60 }, { id: "emmental", qty: 20 }, { id: "cumin", qty: 1, optional: true } ],
    steps: [
      "Écrase grossièrement les haricots rouges avec le cumin.",
      "Étale sur les tortillas, ajoute le maïs, la tomate en dés et l'emmental.",
      "Roule et chauffe 1 minute au micro-ondes (ou 2 minutes par face à la poêle).",
    ],
  },
  {
    id: "quesadillas", slug: "quesadillas-jambon-fromage", name: "Quesadillas jambon-fromage", kind: "plat",
    description: "Croustillantes à la poêle, fondantes à l'intérieur.", emoji: "🫓", hue: 42,
    prepMinutes: 12, difficulty: 1, equipment: ["plaques", "four", "air-fryer"],
    ingredients: [ { id: "tortillas", qty: 2 }, { id: "jambon", qty: 40 }, { id: "emmental", qty: 30 }, { id: "tomates", qty: 60 } ],
    steps: [
      "Sur une tortilla, dépose le jambon, la tomate en dés et l'emmental, couvre d'une deuxième tortilla.",
      "Fais dorer 2-3 minutes par face à la poêle sans matière grasse (ou 6 minutes au four / air fryer à 200 °C).",
      "Coupe en quartiers.",
    ],
  },

  // ════════════════════════ PLATS : SANS CUISSON ════════════════════════
  {
    id: "salade-pois-chiches-thon", slug: "salade-pois-chiches-thon", name: "Salade pois chiches & thon", kind: "plat",
    description: "Aucune cuisson : tout vient de conserves et de crudités.", emoji: "🥗", hue: 85,
    prepMinutes: 10, difficulty: 1, equipment: [], cold: true,
    ingredients: [ { id: "pois-chiches", qty: 130 }, { id: "thon", qty: 52 }, { id: "tomates", qty: 80 }, { id: "concombre", qty: 60 }, { id: "oignon", qty: 15 }, { id: "huile", qty: 10 }, { id: "pain-mie", qty: 50 }, { id: "sel", qty: 1 } ],
    steps: [
      "Rince et égoutte les pois chiches.",
      "Coupe la tomate et le concombre en dés, l'oignon très finement.",
      "Mélange avec le thon émietté, l'huile et le sel. Sers avec le pain.",
    ],
  },
  {
    id: "salade-mexicaine", slug: "salade-mexicaine-haricots-mais", name: "Salade mexicaine haricots & maïs", kind: "plat",
    description: "100 % végétale et sans cuisson.", emoji: "🌽", hue: 55,
    prepMinutes: 10, difficulty: 1, equipment: [], cold: true,
    ingredients: [ { id: "haricots-rouges", qty: 120 }, { id: "mais", qty: 60 }, { id: "tomates", qty: 80 }, { id: "poivrons", qty: 40 }, { id: "oignon", qty: 15 }, { id: "huile", qty: 10 }, { id: "cumin", qty: 1, optional: true }, { id: "pain-mie", qty: 50 }, { id: "sel", qty: 1 } ],
    steps: [
      "Rince et égoutte les haricots rouges et le maïs.",
      "Coupe la tomate et le poivron en dés, l'oignon finement.",
      "Assaisonne avec l'huile, le cumin et le sel. Sers avec le pain.",
    ],
  },
  {
    id: "wrap-froid-thon", slug: "wrap-froid-thon-crudites", name: "Wrap froid thon & crudités", kind: "plat",
    description: "Le déjeuner à emporter, sans aucune cuisson.", emoji: "🌯", hue: 190,
    prepMinutes: 8, difficulty: 1, equipment: [], cold: true,
    ingredients: [ { id: "tortillas", qty: 2 }, { id: "thon", qty: 52 }, { id: "fromage-blanc", qty: 40 }, { id: "tomates", qty: 50 }, { id: "concombre", qty: 40 }, { id: "mais", qty: 30 } ],
    steps: [
      "Mélange le thon émietté avec le fromage blanc.",
      "Étale sur les tortillas, ajoute tomate, concombre et maïs.",
      "Roule serré et coupe en deux.",
    ],
  },
  {
    id: "sandwich-jambon", slug: "sandwich-jambon-emmental-crudites", name: "Sandwich jambon, emmental & crudités", kind: "plat",
    description: "Le sandwich maison, deux fois moins cher qu'acheté.", emoji: "🥪", hue: 20,
    prepMinutes: 5, difficulty: 1, equipment: [], cold: true,
    ingredients: [ { id: "pain-mie", qty: 100 }, { id: "jambon", qty: 40 }, { id: "emmental", qty: 20 }, { id: "tomates", qty: 50 }, { id: "beurre", qty: 8 }, { id: "pommes", qty: 1 } ],
    steps: [
      "Beurre le pain de mie.",
      "Garnis de jambon, d'emmental et de rondelles de tomate.",
      "Accompagne d'une pomme.",
    ],
  },
  {
    id: "tartines-sardines", slug: "tartines-sardines-crudites", name: "Tartines de sardines & crudités", kind: "plat",
    description: "Riche en oméga-3, prêt en 5 minutes.", emoji: "🐟", hue: 210,
    prepMinutes: 5, difficulty: 1, equipment: [], cold: true,
    ingredients: [ { id: "pain-mie", qty: 100 }, { id: "sardines", qty: 65 }, { id: "tomates", qty: 60 }, { id: "concombre", qty: 60 }, { id: "citron", qty: 0.25, optional: true } ],
    steps: [
      "Écrase les sardines égouttées à la fourchette avec le jus de citron.",
      "Tartine sur le pain de mie.",
      "Sers avec la tomate et le concombre en salade.",
    ],
  },
  // ════════════════════════ PLATS DU QUOTIDIEN ════════════════════════
  {
    id: "cordon-bleu-pates", slug: "cordon-bleu-coquillettes", name: "Cordon bleu & coquillettes", kind: "plat",
    description: "Le classique de la cantine, prêt en 15 minutes.", emoji: "🍗", hue: 30,
    prepMinutes: 15, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "cordon-bleu", qty: 1 }, { id: "pates", qty: 100 }, { id: "beurre", qty: 5 }, { id: "huile", qty: 5 }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais cuire les pâtes 9 à 10 minutes dans l'eau bouillante salée.",
      "Pendant ce temps, dore le cordon bleu 4 à 5 minutes par face à la poêle avec l'huile.",
      "Égoutte les pâtes, ajoute le beurre et sers avec le cordon bleu.",
    ],
  },
  {
    id: "cordon-bleu-puree", slug: "cordon-bleu-puree-maison", name: "Cordon bleu & purée maison", kind: "plat",
    description: "Croustillant dehors, purée bien beurrée à côté.", emoji: "🥔", hue: 45,
    prepMinutes: 30, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "cordon-bleu", qty: 1 }, { id: "pommes-de-terre", qty: 250 }, { id: "lait", qty: 60 }, { id: "beurre", qty: 10 }, { id: "huile", qty: 5 }, { id: "sel", qty: 2 } ],
    steps: [
      "Épluche les pommes de terre, coupe-les en morceaux et fais-les cuire 20 minutes dans l'eau salée.",
      "Égoutte-les et écrase-les avec le lait chaud et le beurre.",
      "Dore le cordon bleu 4 à 5 minutes par face à la poêle avec l'huile et sers avec la purée.",
    ],
  },
  {
    id: "cordon-bleu-haricots", slug: "cordon-bleu-haricots-verts", name: "Cordon bleu & haricots verts", kind: "plat",
    description: "La version plus légère, avec des légumes à la place des pâtes.", emoji: "🫛", hue: 100,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "cordon-bleu", qty: 1 }, { id: "haricots-verts", qty: 200 }, { id: "beurre", qty: 5 }, { id: "ail", qty: 3, optional: true }, { id: "huile", qty: 5 }, { id: "sel", qty: 1 } ],
    steps: [
      "Fais cuire les haricots verts 10 minutes dans l'eau bouillante salée (ou 6 minutes au micro-ondes avec un fond d'eau).",
      "Dore le cordon bleu 4 à 5 minutes par face à la poêle avec l'huile.",
      "Fais revenir les haricots 2 minutes avec le beurre et l'ail haché, puis sers.",
    ],
  },
  {
    id: "nuggets-frites", slug: "nuggets-frites", name: "Nuggets & frites", kind: "plat",
    description: "Le repas plaisir sans friteuse : au four, en air fryer ou à la poêle.", emoji: "🍟", hue: 48,
    prepMinutes: 25, difficulty: 1, equipment: ["four", "air-fryer", "plaques"],
    ingredients: [ { id: "nuggets", qty: 120 }, { id: "frites", qty: 200 }, { id: "concombre", qty: 80 }, { id: "huile", qty: 5 }, { id: "sel", qty: 1 } ],
    steps: [
      "Préchauffe le four à 220 °C et étale les frites sur une plaque (ou fais-les dorer 15 minutes à la poêle avec l'huile, en remuant souvent).",
      "Après 10 minutes, ajoute les nuggets et poursuis 12 à 15 minutes en retournant à mi-cuisson (15 minutes à 200 °C en air fryer ; 8 minutes à la poêle).",
      "Sers avec le concombre en rondelles.",
    ],
  },
  {
    id: "steak-frites", slug: "steak-hache-frites", name: "Steak haché & frites", kind: "plat",
    description: "Le bistrot à la maison, sans friteuse.", emoji: "🥩", hue: 15,
    prepMinutes: 25, difficulty: 1, equipment: ["four", "air-fryer", "plaques"],
    ingredients: [ { id: "steak-hache", qty: 1 }, { id: "frites", qty: 200 }, { id: "tomates", qty: 100 }, { id: "huile", qty: 5 }, { id: "sel", qty: 1 } ],
    steps: [
      "Enfourne les frites 20 à 25 minutes à 220 °C (15 minutes à 200 °C en air fryer, ou 15 minutes à la poêle avec l'huile en remuant).",
      "Cuis le steak haché 8 à 10 minutes au four ou en air fryer, ou 3 minutes par face à la poêle si tu as des plaques.",
      "Sers avec la tomate en salade.",
    ],
  },
  {
    id: "steak-pates-tomate", slug: "steak-hache-pates-sauce-tomate", name: "Steak haché, pâtes & sauce tomate", kind: "plat",
    description: "Simple, rassasiant et prêt en 20 minutes.", emoji: "🍝", hue: 5,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "steak-hache", qty: 1 }, { id: "pates", qty: 100 }, { id: "tomates-concassees", qty: 100 }, { id: "oignon", qty: 20 }, { id: "herbes-provence", qty: 0.5, optional: true }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais cuire les pâtes dans l'eau bouillante salée.",
      "Fais revenir l'oignon émincé 3 minutes, ajoute les tomates concassées et les herbes, laisse mijoter 8 minutes.",
      "Cuis le steak 3 minutes par face dans une autre poêle et sers avec les pâtes nappées de sauce.",
    ],
  },
  {
    id: "burger-frites", slug: "burger-maison-frites", name: "Burger maison & frites", kind: "plat",
    description: "Plus simple et moins cher qu'au fast-food.", emoji: "🍔", hue: 25,
    prepMinutes: 25, difficulty: 1, equipment: ["four", "air-fryer", "plaques"],
    ingredients: [ { id: "pain-burger", qty: 1 }, { id: "steak-hache", qty: 1 }, { id: "emmental", qty: 20 }, { id: "tomates", qty: 50 }, { id: "oignon", qty: 15 }, { id: "frites", qty: 150 }, { id: "huile", qty: 5 }, { id: "moutarde", qty: 5, optional: true } ],
    steps: [
      "Enfourne les frites 20 à 25 minutes à 220 °C (15 minutes en air fryer, ou 15 minutes à la poêle avec l'huile).",
      "Cuis le steak 8 à 10 minutes au four ou en air fryer (3 minutes par face à la poêle), ajoute l'emmental sur le dessus la dernière minute.",
      "Toaste le pain 2 minutes, puis monte le burger avec la moutarde, la tomate et l'oignon en rondelles.",
    ],
  },
  {
    id: "saucisses-lentilles", slug: "saucisses-lentilles", name: "Saucisses aux lentilles", kind: "plat",
    description: "Le plat mijoté du quotidien, encore meilleur le lendemain.", emoji: "🌭", hue: 28,
    prepMinutes: 35, difficulty: 1, equipment: ["plaques"], mealPrep: true,
    ingredients: [ { id: "saucisses", qty: 2 }, { id: "lentilles-vertes", qty: 70 }, { id: "carottes", qty: 60 }, { id: "oignon", qty: 30 }, { id: "bouillon", qty: 0.5 }, { id: "sel", qty: 1 } ],
    steps: [
      "Fais revenir l'oignon et les carottes en rondelles 3 minutes dans une casserole.",
      "Ajoute les lentilles, le bouillon émietté et 3 fois leur volume d'eau, puis laisse cuire 25 minutes.",
      "Ajoute les saucisses coupées en tronçons les 5 dernières minutes pour les réchauffer.",
    ],
  },
  {
    id: "saucisses-puree", slug: "saucisses-puree", name: "Saucisses & purée", kind: "plat",
    description: "Le duo réconfortant qui plaît à tout le monde.", emoji: "🌭", hue: 50,
    prepMinutes: 25, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "saucisses", qty: 2 }, { id: "pommes-de-terre", qty: 250 }, { id: "lait", qty: 60 }, { id: "beurre", qty: 10 }, { id: "sel", qty: 2 } ],
    steps: [
      "Épluche les pommes de terre, coupe-les en morceaux et fais-les cuire 20 minutes dans l'eau salée.",
      "Réchauffe les saucisses 5 minutes dans l'eau frémissante (sans bouillir) ou dore-les à la poêle.",
      "Écrase les pommes de terre avec le lait chaud et le beurre, puis sers avec les saucisses.",
    ],
  },
  {
    id: "carbonara", slug: "pates-carbonara", name: "Pâtes carbonara", kind: "plat",
    description: "Sans crème : l'œuf fait la sauce, en 15 minutes.", emoji: "🍝", hue: 55,
    prepMinutes: 15, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "pates", qty: 110 }, { id: "lardons", qty: 50 }, { id: "oeufs", qty: 1 }, { id: "emmental", qty: 15 }, { id: "poivre", qty: 0.3, optional: true }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais cuire les pâtes dans l'eau bouillante salée et garde une petite louche d'eau de cuisson.",
      "Dore les lardons 5 minutes à la poêle, sans matière grasse. Bats l'œuf avec l'emmental et le poivre.",
      "Hors du feu, mélange les pâtes égouttées avec les lardons, l'œuf battu et un peu d'eau de cuisson jusqu'à obtenir une sauce crémeuse.",
    ],
  },
  {
    id: "pates-chorizo", slug: "pates-chorizo-poivron", name: "Pâtes chorizo & poivron", kind: "plat",
    description: "Un peu de chorizo suffit à parfumer tout le plat.", emoji: "🌶️", hue: 8,
    prepMinutes: 20, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "pates", qty: 110 }, { id: "chorizo", qty: 30 }, { id: "poivrons", qty: 80 }, { id: "tomates-concassees", qty: 80 }, { id: "oignon", qty: 20 }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais cuire les pâtes dans l'eau bouillante salée.",
      "Fais revenir le chorizo en dés, l'oignon et le poivron en lanières 5 minutes.",
      "Ajoute les tomates concassées, laisse mijoter 5 minutes et mélange avec les pâtes égouttées.",
    ],
  },
  {
    id: "gnocchi-tomate-mozza", slug: "gnocchi-gratines-tomate-mozzarella", name: "Gnocchi gratinés tomate-mozzarella", kind: "plat",
    description: "Fondant et doré, sans précuire les gnocchi.", emoji: "🧀", hue: 0,
    prepMinutes: 25, difficulty: 1, equipment: ["four", "air-fryer"],
    ingredients: [ { id: "gnocchi", qty: 200 }, { id: "tomates-concassees", qty: 120 }, { id: "mozzarella", qty: 50 }, { id: "herbes-provence", qty: 0.5, optional: true }, { id: "sel", qty: 1 } ],
    steps: [
      "Préchauffe le four à 200 °C.",
      "Mélange les gnocchi crus avec les tomates concassées, les herbes et le sel dans un plat.",
      "Couvre de mozzarella en morceaux et enfourne 20 minutes (15 minutes en air fryer).",
    ],
  },
  {
    id: "gnocchi-lardons", slug: "gnocchi-poeles-lardons-creme", name: "Gnocchi poêlés, lardons & crème", kind: "plat",
    description: "Croustillants à la poêle, prêts en 15 minutes.", emoji: "🥔", hue: 35,
    prepMinutes: 15, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "gnocchi", qty: 200 }, { id: "lardons", qty: 40 }, { id: "creme", qty: 40 }, { id: "oignon", qty: 20 }, { id: "poivre", qty: 0.3, optional: true } ],
    steps: [
      "Fais dorer les gnocchi 6 à 8 minutes à la poêle, sans les cuire avant, en remuant souvent.",
      "Ajoute les lardons et l'oignon émincé, poursuis 4 minutes.",
      "Verse la crème, poivre, laisse épaissir 1 minute et sers.",
    ],
  },
  {
    id: "poisson-pane-riz", slug: "poisson-pane-riz-petits-pois", name: "Poisson pané, riz & petits pois", kind: "plat",
    description: "Le poisson que même les difficiles mangent.", emoji: "🐟", hue: 200,
    prepMinutes: 25, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "poisson-pane", qty: 2 }, { id: "riz", qty: 70 }, { id: "petits-pois", qty: 100 }, { id: "beurre", qty: 5 }, { id: "citron", qty: 0.25, optional: true }, { id: "huile", qty: 5 }, { id: "sel", qty: 1 } ],
    steps: [
      "Fais cuire le riz 12 minutes dans l'eau salée, en ajoutant les petits pois les 5 dernières minutes.",
      "Dore les panés 4 minutes par face à la poêle avec l'huile (ou 15 minutes au four à 220 °C).",
      "Égoutte le riz et les petits pois, ajoute le beurre et sers avec un quartier de citron.",
    ],
  },
  {
    id: "quiche-lorraine", slug: "quiche-lorraine", name: "Quiche lorraine", kind: "plat",
    description: "La vraie, avec sa pâte : une quiche fait 4 parts.", emoji: "🥧", hue: 46,
    prepMinutes: 45, difficulty: 2, equipment: ["four", "air-fryer"], mealPrep: true,
    ingredients: [ { id: "pate-brisee", qty: 0.25 }, { id: "oeufs", qty: 0.75 }, { id: "lait", qty: 60 }, { id: "creme", qty: 40 }, { id: "lardons", qty: 40 }, { id: "emmental", qty: 15 }, { id: "sel", qty: 1 } ],
    steps: [
      "Préchauffe le four à 200 °C et déroule la pâte dans un moule en gardant le papier.",
      "Répartis les lardons et l'emmental, puis verse les œufs battus avec le lait et la crème.",
      "Enfourne 30 à 35 minutes jusqu'à ce que la quiche soit dorée (25 minutes à 170 °C en air fryer).",
    ],
  },
  {
    id: "tarte-tomate", slug: "tarte-tomate-moutarde", name: "Tarte tomate-moutarde", kind: "plat",
    description: "La tarte d'été végétarienne, avec 4 ingrédients.", emoji: "🍅", hue: 12,
    prepMinutes: 40, difficulty: 1, equipment: ["four", "air-fryer"],
    ingredients: [ { id: "pate-brisee", qty: 0.33 }, { id: "tomates", qty: 150 }, { id: "moutarde", qty: 10 }, { id: "emmental", qty: 15 }, { id: "herbes-provence", qty: 0.5, optional: true } ],
    steps: [
      "Préchauffe le four à 200 °C et déroule la pâte dans un moule.",
      "Étale la moutarde sur le fond, parsème d'emmental et couvre de tomates en rondelles.",
      "Ajoute les herbes et enfourne 30 minutes (25 minutes en air fryer).",
    ],
  },
  {
    id: "lasagnes", slug: "lasagnes-bolognaise", name: "Lasagnes à la bolognaise", kind: "plat",
    description: "Le grand plat familial, à préparer le dimanche pour la semaine.", emoji: "🍲", hue: 18,
    prepMinutes: 70, difficulty: 2, equipment: ["four"], mealPrep: true,
    ingredients: [ { id: "lasagnes", qty: 60 }, { id: "boeuf-hache", qty: 80 }, { id: "tomates-concassees", qty: 120 }, { id: "oignon", qty: 30 }, { id: "lait", qty: 120 }, { id: "farine", qty: 10 }, { id: "beurre", qty: 10 }, { id: "emmental", qty: 20 }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais revenir l'oignon et la viande 6 minutes, ajoute les tomates concassées et laisse mijoter 15 minutes.",
      "Pour la béchamel, fais fondre le beurre, ajoute la farine puis le lait en fouettant jusqu'à ce que ça épaississe.",
      "Dans un plat, alterne feuilles de lasagne, bolognaise et béchamel, termine par la béchamel et l'emmental.",
      "Enfourne 35 minutes à 180 °C.",
    ],
    tips: "Les parts se congèlent très bien : prépare un grand plat et garde des portions pour les soirs pressés.",
  },
  {
    id: "couscous-merguez", slug: "couscous-merguez-express", name: "Couscous merguez express", kind: "plat",
    description: "Tout le goût du couscous en 25 minutes.", emoji: "🌭", hue: 22,
    prepMinutes: 25, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "merguez", qty: 2 }, { id: "semoule", qty: 70 }, { id: "poelee-legumes", qty: 150 }, { id: "pois-chiches", qty: 50 }, { id: "bouillon", qty: 0.5 }, { id: "cumin", qty: 1, optional: true }, { id: "sel", qty: 1 } ],
    steps: [
      "Fais cuire les merguez 10 minutes à la poêle en les retournant.",
      "Dans une casserole, fais cuire la poêlée de légumes et les pois chiches 10 minutes avec le bouillon, le cumin et un verre d'eau.",
      "Verse autant d'eau bouillante que de semoule, couvre 5 minutes, égraine et sers avec les légumes et les merguez.",
    ],
  },
  {
    id: "poulet-creme-champignons", slug: "poulet-creme-champignons-riz", name: "Poulet à la crème, champignons & riz", kind: "plat",
    description: "Le plat du dimanche, en version semaine.", emoji: "🍄", hue: 38,
    prepMinutes: 25, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "poulet-filet", qty: 110 }, { id: "champignons", qty: 80 }, { id: "creme", qty: 50 }, { id: "riz", qty: 70 }, { id: "oignon", qty: 20 }, { id: "huile", qty: 5 }, { id: "sel", qty: 1 } ],
    steps: [
      "Fais cuire le riz 12 minutes dans l'eau salée.",
      "Dore le poulet en morceaux 5 minutes avec l'huile, ajoute l'oignon et les champignons émincés, poursuis 5 minutes.",
      "Verse la crème, laisse mijoter 3 minutes et sers avec le riz.",
    ],
  },
  {
    id: "coquillettes-jambon", slug: "coquillettes-jambon-emmental", name: "Coquillettes jambon-emmental", kind: "plat",
    description: "Le réconfort express : 4 ingrédients, 12 minutes.", emoji: "🧈", hue: 52,
    prepMinutes: 12, difficulty: 1, equipment: ["plaques"],
    ingredients: [ { id: "pates", qty: 110 }, { id: "jambon", qty: 40 }, { id: "emmental", qty: 25 }, { id: "beurre", qty: 8 }, { id: "sel", qty: 2 } ],
    steps: [
      "Fais cuire les pâtes 9 à 10 minutes dans l'eau bouillante salée.",
      "Coupe le jambon en dés.",
      "Égoutte les pâtes et mélange-les tout de suite avec le beurre, le jambon et l'emmental pour qu'il fonde.",
    ],
  },
  {
    id: "puree-jambon", slug: "puree-maison-jambon", name: "Purée maison & jambon", kind: "plat",
    description: "Doux et réconfortant, même au micro-ondes.", emoji: "🥔", hue: 48,
    prepMinutes: 25, difficulty: 1, equipment: ["plaques", "micro-ondes"],
    ingredients: [ { id: "pommes-de-terre", qty: 250 }, { id: "lait", qty: 70 }, { id: "beurre", qty: 10 }, { id: "jambon", qty: 40 }, { id: "emmental", qty: 10, optional: true }, { id: "sel", qty: 2 } ],
    steps: [
      "Épluche et coupe les pommes de terre, puis cuis-les 20 minutes dans l'eau salée (ou 10 minutes au micro-ondes, couvertes, avec un fond d'eau).",
      "Écrase-les avec le lait chaud et le beurre, et ajoute l'emmental si tu en as.",
      "Sers avec le jambon.",
    ],
  },
];
