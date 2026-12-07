import type { Ingredient } from "../domain/types";

/**
 * Catalogue d'ingrédients.
 *
 * ⚠️ PRIX INDICATIFS : les prix ci-dessous sont des estimations d'ordre de grandeur
 * pour un conditionnement standard en supermarché discount en France. Ils ne
 * proviennent PAS d'un relevé en magasin et ne doivent jamais être présentés
 * comme des prix réels. L'utilisateur peut les modifier, et l'architecture
 * (voir src/lib/pricing) permet de brancher plus tard des prix d'enseignes.
 *
 * Les valeurs caloriques sont approximatives (ordre de grandeur des tables
 * de composition nutritionnelle usuelles).
 */
export const INGREDIENTS: Ingredient[] = [
  // ── Féculents ───────────────────────────────────────────────
  { id: "pates", name: "Pâtes", category: "feculents", unit: "g", pack: { size: 500, label: "Paquet 500 g", price: 0.89 }, kcal: 355, origin: "vegetal", allergens: ["gluten"], storage: "placard", perishable: false },
  { id: "riz", name: "Riz long", category: "feculents", unit: "g", pack: { size: 1000, label: "Paquet 1 kg", price: 1.59 }, kcal: 350, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "semoule", name: "Semoule de blé", category: "feculents", unit: "g", pack: { size: 1000, label: "Paquet 1 kg", price: 1.49 }, kcal: 360, origin: "vegetal", allergens: ["gluten"], storage: "placard", perishable: false },
  { id: "nouilles", name: "Nouilles chinoises", category: "feculents", unit: "g", pack: { size: 250, label: "Paquet 250 g", price: 1.29 }, kcal: 360, origin: "vegetal", allergens: ["gluten"], storage: "placard", perishable: false },
  { id: "lentilles-corail", name: "Lentilles corail", category: "feculents", unit: "g", pack: { size: 500, label: "Paquet 500 g", price: 1.69 }, kcal: 340, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "lentilles-vertes", name: "Lentilles vertes", category: "feculents", unit: "g", pack: { size: 500, label: "Paquet 500 g", price: 1.39 }, kcal: 330, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "flocons-avoine", name: "Flocons d'avoine", category: "feculents", unit: "g", pack: { size: 500, label: "Paquet 500 g", price: 0.99 }, kcal: 370, origin: "vegetal", allergens: ["gluten"], storage: "placard", perishable: false },
  { id: "farine", name: "Farine de blé", category: "feculents", unit: "g", pack: { size: 1000, label: "Paquet 1 kg", price: 0.85 }, kcal: 345, origin: "vegetal", allergens: ["gluten"], storage: "placard", perishable: false },
  { id: "pommes-de-terre", name: "Pommes de terre", category: "fruits-legumes", unit: "g", pack: { size: 2500, label: "Filet 2,5 kg", price: 2.49 }, kcal: 80, origin: "vegetal", allergens: [], storage: "placard", perishable: false },

  // ── Boulangerie ─────────────────────────────────────────────
  { id: "pain-mie", name: "Pain de mie", category: "boulangerie", unit: "g", pack: { size: 500, label: "Paquet 500 g", price: 1.29 }, kcal: 265, origin: "vegetal", allergens: ["gluten"], storage: "placard", perishable: false },
  { id: "tortillas", name: "Tortillas de blé", category: "boulangerie", unit: "pc", pack: { size: 8, label: "Paquet de 8", price: 1.49 }, kcal: 120, origin: "vegetal", allergens: ["gluten"], storage: "placard", perishable: false, pieceLabel: { one: "tortilla", many: "tortillas" } },

  // ── Conserves ───────────────────────────────────────────────
  { id: "tomates-concassees", name: "Tomates concassées", category: "conserves", unit: "g", pack: { size: 400, label: "Boîte 400 g", price: 0.69 }, kcal: 25, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "concentre-tomate", name: "Concentré de tomate", category: "conserves", unit: "g", pack: { size: 140, label: "Boîte 140 g", price: 0.79 }, kcal: 90, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "pois-chiches", name: "Pois chiches (égouttés)", category: "conserves", unit: "g", pack: { size: 265, label: "Boîte 400 g (265 g égouttés)", price: 0.79 }, kcal: 120, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "haricots-rouges", name: "Haricots rouges (égouttés)", category: "conserves", unit: "g", pack: { size: 250, label: "Boîte 400 g (250 g égouttés)", price: 0.79 }, kcal: 110, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "mais", name: "Maïs doux (égoutté)", category: "conserves", unit: "g", pack: { size: 285, label: "Boîte 285 g égouttés", price: 0.89 }, kcal: 90, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "thon", name: "Thon au naturel (égoutté)", category: "conserves", unit: "g", pack: { size: 104, label: "Boîte 140 g (104 g égouttés)", price: 1.49 }, kcal: 115, origin: "poisson", allergens: ["poisson"], storage: "placard", perishable: false },
  { id: "sardines", name: "Sardines à l'huile", category: "conserves", unit: "g", pack: { size: 135, label: "Boîte 135 g", price: 1.19 }, kcal: 220, origin: "poisson", allergens: ["poisson"], storage: "placard", perishable: false },
  { id: "lait-coco", name: "Lait de coco", category: "conserves", unit: "ml", pack: { size: 400, label: "Boîte 400 ml", price: 1.19 }, kcal: 170, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "compote", name: "Compote sans sucres ajoutés", category: "conserves", unit: "g", pack: { size: 400, label: "Lot 4 × 100 g", price: 1.29 }, kcal: 60, origin: "vegetal", allergens: [], storage: "placard", perishable: false },

  // ── Fruits & légumes frais ──────────────────────────────────
  { id: "oignon", name: "Oignons jaunes", category: "fruits-legumes", unit: "g", pack: { size: 1000, label: "Filet 1 kg", price: 1.39 }, kcal: 40, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "ail", name: "Ail", category: "fruits-legumes", unit: "g", pack: { size: 100, label: "Filet ~100 g", price: 0.89 }, kcal: 130, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "carottes", name: "Carottes", category: "fruits-legumes", unit: "g", pack: { size: 1000, label: "Sachet 1 kg", price: 1.19 }, kcal: 36, origin: "vegetal", allergens: [], storage: "frais", perishable: false },
  { id: "courgettes", name: "Courgettes", category: "fruits-legumes", unit: "g", pack: { size: 1000, label: "1 kg", price: 2.49 }, kcal: 17, origin: "vegetal", allergens: [], storage: "frais", perishable: true },
  { id: "tomates", name: "Tomates", category: "fruits-legumes", unit: "g", pack: { size: 1000, label: "1 kg", price: 2.49 }, kcal: 18, origin: "vegetal", allergens: [], storage: "frais", perishable: true },
  { id: "poivrons", name: "Poivrons", category: "fruits-legumes", unit: "g", pack: { size: 450, label: "Lot de 3 (~450 g)", price: 1.99 }, kcal: 25, origin: "vegetal", allergens: [], storage: "frais", perishable: true },
  { id: "champignons", name: "Champignons de Paris", category: "fruits-legumes", unit: "g", pack: { size: 500, label: "Barquette 500 g", price: 1.99 }, kcal: 22, origin: "vegetal", allergens: [], storage: "frais", perishable: true },
  { id: "concombre", name: "Concombre", category: "fruits-legumes", unit: "g", pack: { size: 400, label: "1 pièce (~400 g)", price: 0.79 }, kcal: 12, origin: "vegetal", allergens: [], storage: "frais", perishable: true },
  { id: "citron", name: "Citron", category: "fruits-legumes", unit: "pc", pack: { size: 4, label: "Filet de 4", price: 1.49 }, kcal: 15, origin: "vegetal", allergens: [], storage: "frais", perishable: false, pieceLabel: { one: "citron", many: "citrons" } },
  { id: "bananes", name: "Bananes", category: "fruits-legumes", unit: "pc", pack: { size: 6, label: "Régime ~1 kg (6)", price: 1.69 }, kcal: 100, origin: "vegetal", allergens: [], storage: "frais", perishable: true, pieceLabel: { one: "banane", many: "bananes" } },
  { id: "pommes", name: "Pommes", category: "fruits-legumes", unit: "pc", pack: { size: 6, label: "Sachet 1 kg (6)", price: 1.99 }, kcal: 75, origin: "vegetal", allergens: [], storage: "frais", perishable: false, pieceLabel: { one: "pomme", many: "pommes" } },

  // ── Surgelés ────────────────────────────────────────────────
  { id: "epinards-surgeles", name: "Épinards hachés surgelés", category: "surgeles", unit: "g", pack: { size: 1000, label: "Sachet 1 kg", price: 1.79 }, kcal: 25, origin: "vegetal", allergens: [], storage: "surgele", perishable: false },
  { id: "poelee-legumes", name: "Poêlée de légumes surgelée", category: "surgeles", unit: "g", pack: { size: 1000, label: "Sachet 1 kg", price: 1.99 }, kcal: 45, origin: "vegetal", allergens: [], storage: "surgele", perishable: false },
  { id: "petits-pois", name: "Petits pois surgelés", category: "surgeles", unit: "g", pack: { size: 1000, label: "Sachet 1 kg", price: 1.89 }, kcal: 80, origin: "vegetal", allergens: [], storage: "surgele", perishable: false },
  { id: "haricots-verts", name: "Haricots verts surgelés", category: "surgeles", unit: "g", pack: { size: 1000, label: "Sachet 1 kg", price: 1.79 }, kcal: 30, origin: "vegetal", allergens: [], storage: "surgele", perishable: false },
  { id: "fruits-rouges", name: "Fruits rouges surgelés", category: "surgeles", unit: "g", pack: { size: 500, label: "Sachet 500 g", price: 2.49 }, kcal: 45, origin: "vegetal", allergens: [], storage: "surgele", perishable: false },
  { id: "poisson-blanc", name: "Filets de poisson blanc surgelés", category: "surgeles", unit: "g", pack: { size: 1000, label: "Sachet 1 kg", price: 5.99 }, kcal: 80, origin: "poisson", allergens: ["poisson"], storage: "surgele", perishable: false },

  // ── Protéines ───────────────────────────────────────────────
  { id: "oeufs", name: "Œufs", category: "proteines", unit: "pc", pack: { size: 6, label: "Boîte de 6", price: 1.79 }, kcal: 75, origin: "oeuf", allergens: ["oeuf"], storage: "frais", perishable: false, pieceLabel: { one: "œuf", many: "œufs" } },
  { id: "poulet-filet", name: "Filets de poulet", category: "proteines", unit: "g", pack: { size: 500, label: "Barquette 500 g", price: 5.49 }, kcal: 120, origin: "viande", allergens: [], storage: "frais", perishable: true },
  { id: "poulet-cuisses", name: "Hauts de cuisse de poulet", category: "proteines", unit: "g", pack: { size: 1000, label: "Barquette 1 kg", price: 5.99 }, kcal: 170, origin: "viande", allergens: [], storage: "frais", perishable: true },
  { id: "boeuf-hache", name: "Bœuf haché 15 %", category: "proteines", unit: "g", pack: { size: 500, label: "Barquette 500 g", price: 4.99 }, kcal: 215, origin: "viande", allergens: [], storage: "frais", perishable: true },
  { id: "lardons", name: "Lardons fumés", category: "proteines", unit: "g", pack: { size: 200, label: "Lot 2 × 100 g", price: 1.79 }, kcal: 280, origin: "porc", allergens: [], storage: "frais", perishable: true },
  { id: "jambon", name: "Jambon blanc", category: "proteines", unit: "g", pack: { size: 160, label: "4 tranches (160 g)", price: 1.69 }, kcal: 115, origin: "porc", allergens: [], storage: "frais", perishable: true },
  { id: "tofu", name: "Tofu nature", category: "proteines", unit: "g", pack: { size: 400, label: "Bloc 400 g", price: 2.59 }, kcal: 120, origin: "vegetal", allergens: ["soja"], storage: "frais", perishable: true },

  // ── Produits laitiers & alternatives ────────────────────────
  { id: "lait", name: "Lait demi-écrémé", category: "produits-laitiers", unit: "ml", pack: { size: 1000, label: "Brique 1 L", price: 0.99 }, kcal: 46, origin: "laitier", allergens: ["lactose"], storage: "placard", perishable: false },
  { id: "boisson-soja", name: "Boisson au soja", category: "produits-laitiers", unit: "ml", pack: { size: 1000, label: "Brique 1 L", price: 1.29 }, kcal: 40, origin: "vegetal", allergens: ["soja"], storage: "placard", perishable: false },
  { id: "beurre", name: "Beurre doux", category: "produits-laitiers", unit: "g", pack: { size: 250, label: "Plaquette 250 g", price: 2.29 }, kcal: 745, origin: "laitier", allergens: ["lactose"], storage: "frais", perishable: false },
  { id: "emmental", name: "Emmental râpé", category: "produits-laitiers", unit: "g", pack: { size: 200, label: "Sachet 200 g", price: 1.89 }, kcal: 380, origin: "laitier", allergens: ["lactose"], storage: "frais", perishable: false },
  { id: "mozzarella", name: "Mozzarella", category: "produits-laitiers", unit: "g", pack: { size: 125, label: "Boule 125 g", price: 0.79 }, kcal: 250, origin: "laitier", allergens: ["lactose"], storage: "frais", perishable: true },
  { id: "creme", name: "Crème fraîche légère", category: "produits-laitiers", unit: "ml", pack: { size: 200, label: "Pot 20 cl", price: 0.95 }, kcal: 160, origin: "laitier", allergens: ["lactose"], storage: "frais", perishable: true },
  { id: "yaourt", name: "Yaourt nature", category: "produits-laitiers", unit: "pc", pack: { size: 4, label: "Lot de 4 × 125 g", price: 0.79 }, kcal: 60, origin: "laitier", allergens: ["lactose"], storage: "frais", perishable: false, pieceLabel: { one: "yaourt", many: "yaourts" } },
  { id: "fromage-blanc", name: "Fromage blanc", category: "produits-laitiers", unit: "g", pack: { size: 500, label: "Pot 500 g", price: 1.19 }, kcal: 75, origin: "laitier", allergens: ["lactose"], storage: "frais", perishable: true },

  // ── Épicerie sucrée / salée ─────────────────────────────────
  { id: "confiture", name: "Confiture", category: "epicerie", unit: "g", pack: { size: 370, label: "Pot 370 g", price: 1.39 }, kcal: 240, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "beurre-cacahuete", name: "Beurre de cacahuète", category: "epicerie", unit: "g", pack: { size: 350, label: "Pot 350 g", price: 2.29 }, kcal: 600, origin: "vegetal", allergens: ["arachide"], storage: "placard", perishable: false },
  { id: "levure", name: "Levure chimique", category: "epicerie", unit: "g", pack: { size: 66, label: "6 sachets (66 g)", price: 0.69 }, kcal: 100, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "pesto", name: "Pesto vert", category: "epicerie", unit: "g", pack: { size: 190, label: "Pot 190 g", price: 1.49 }, kcal: 450, origin: "laitier", allergens: ["lactose", "fruits-a-coque"], storage: "placard", perishable: false },
  { id: "bouillon", name: "Bouillon de légumes", category: "condiments", unit: "pc", pack: { size: 10, label: "Boîte de 10 cubes", price: 0.99 }, kcal: 20, origin: "vegetal", allergens: ["celeri"], storage: "placard", perishable: false, pieceLabel: { one: "cube", many: "cubes" } },
  { id: "sauce-soja", name: "Sauce soja", category: "condiments", unit: "ml", pack: { size: 250, label: "Bouteille 25 cl", price: 1.49 }, kcal: 60, origin: "vegetal", allergens: ["soja", "gluten"], storage: "placard", perishable: false },
  { id: "moutarde", name: "Moutarde", category: "condiments", unit: "g", pack: { size: 210, label: "Pot 210 g", price: 0.79 }, kcal: 150, origin: "vegetal", allergens: ["moutarde"], storage: "placard", perishable: false },
  { id: "curry", name: "Curry en poudre", category: "condiments", unit: "g", pack: { size: 50, label: "Pot 50 g", price: 1.29 }, kcal: 325, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "paprika", name: "Paprika", category: "condiments", unit: "g", pack: { size: 50, label: "Pot 50 g", price: 1.29 }, kcal: 280, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "cumin", name: "Cumin moulu", category: "condiments", unit: "g", pack: { size: 40, label: "Pot 40 g", price: 1.29 }, kcal: 375, origin: "vegetal", allergens: [], storage: "placard", perishable: false },
  { id: "herbes-provence", name: "Herbes de Provence", category: "condiments", unit: "g", pack: { size: 20, label: "Pot 20 g", price: 0.99 }, kcal: 270, origin: "vegetal", allergens: [], storage: "placard", perishable: false },

  // ── Plats du quotidien (produits prêts à cuire) ────────────
  { id: "cordon-bleu", name: "Cordons bleus de dinde", category: "proteines", unit: "pc", pack: { size: 4, label: "Boîte de 4 (400 g)", price: 3.49 }, kcal: 230, origin: "porc", allergens: ["gluten",  "lactose",  "oeuf"], storage: "frais", perishable: true, pieceLabel: { one: "cordon bleu", many: "cordons bleus" } },
  { id: "saucisses", name: "Saucisses de Strasbourg", category: "proteines", unit: "pc", pack: { size: 10, label: "Paquet de 10 (350 g)", price: 2.29 }, kcal: 95, origin: "porc", allergens: [], storage: "frais", perishable: true, pieceLabel: { one: "saucisse", many: "saucisses" } },
  { id: "merguez", name: "Merguez", category: "proteines", unit: "pc", pack: { size: 6, label: "Barquette de 6 (~330 g)", price: 2.99 }, kcal: 160, origin: "viande", allergens: [], storage: "frais", perishable: true, pieceLabel: { one: "merguez", many: "merguez" } },
  { id: "chorizo", name: "Chorizo doux", category: "proteines", unit: "g", pack: { size: 100, label: "Sachet 100 g", price: 1.49 }, kcal: 450, origin: "porc", allergens: [], storage: "frais", perishable: false },
  { id: "steak-hache", name: "Steaks hachés surgelés 15 %", category: "surgeles", unit: "pc", pack: { size: 10, label: "Boîte de 10 × 100 g", price: 5.49 }, kcal: 215, origin: "viande", allergens: [], storage: "surgele", perishable: false, pieceLabel: { one: "steak haché", many: "steaks hachés" } },
  { id: "nuggets", name: "Nuggets de poulet surgelés", category: "surgeles", unit: "g", pack: { size: 500, label: "Boîte 500 g", price: 3.29 }, kcal: 240, origin: "viande", allergens: ["gluten"], storage: "surgele", perishable: false },
  { id: "poisson-pane", name: "Poisson pané surgelé", category: "surgeles", unit: "pc", pack: { size: 10, label: "Boîte de 10 (400 g)", price: 2.99 }, kcal: 90, origin: "poisson", allergens: ["poisson",  "gluten"], storage: "surgele", perishable: false, pieceLabel: { one: "pané", many: "panés" } },
  { id: "frites", name: "Frites surgelées", category: "surgeles", unit: "g", pack: { size: 1000, label: "Sachet 1 kg", price: 1.69 }, kcal: 150, origin: "vegetal", allergens: [], storage: "surgele", perishable: false },
  { id: "gnocchi", name: "Gnocchi de pomme de terre", category: "feculents", unit: "g", pack: { size: 500, label: "Paquet 500 g", price: 1.19 }, kcal: 160, origin: "vegetal", allergens: ["gluten"], storage: "placard", perishable: false },
  { id: "lasagnes", name: "Feuilles de lasagne", category: "feculents", unit: "g", pack: { size: 500, label: "Paquet 500 g", price: 1.29 }, kcal: 355, origin: "vegetal", allergens: ["gluten"], storage: "placard", perishable: false },
  { id: "pate-brisee", name: "Pâte brisée", category: "boulangerie", unit: "pc", pack: { size: 1, label: "Rouleau 230 g", price: 0.95 }, kcal: 900, origin: "vegetal", allergens: ["gluten"], storage: "frais", perishable: false, pieceLabel: { one: "rouleau", many: "rouleaux" } },
  { id: "pain-burger", name: "Pains à burger", category: "boulangerie", unit: "pc", pack: { size: 4, label: "Paquet de 4", price: 1.29 }, kcal: 150, origin: "vegetal", allergens: ["gluten",  "sesame"], storage: "placard", perishable: false, pieceLabel: { one: "pain", many: "pains" } },

  // ── Basiques de placard (exclus du panier si l'utilisateur les a déjà) ──
  { id: "huile", name: "Huile de tournesol", category: "condiments", unit: "ml", pack: { size: 1000, label: "Bouteille 1 L", price: 1.99 }, kcal: 900, origin: "vegetal", allergens: [], storage: "placard", perishable: false, pantry: true },
  { id: "sel", name: "Sel fin", category: "condiments", unit: "g", pack: { size: 1000, label: "Paquet 1 kg", price: 0.39 }, kcal: 0, origin: "vegetal", allergens: [], storage: "placard", perishable: false, pantry: true },
  { id: "poivre", name: "Poivre moulu", category: "condiments", unit: "g", pack: { size: 50, label: "Pot 50 g", price: 1.29 }, kcal: 0, origin: "vegetal", allergens: [], storage: "placard", perishable: false, pantry: true },
  { id: "sucre", name: "Sucre en poudre", category: "epicerie", unit: "g", pack: { size: 1000, label: "Paquet 1 kg", price: 1.09 }, kcal: 400, origin: "vegetal", allergens: [], storage: "placard", perishable: false, pantry: true },
];
