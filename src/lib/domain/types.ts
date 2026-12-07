/**
 * Types métier de MealBudget.
 *
 * Unités de base :
 *  - "g"  : grammes
 *  - "ml" : millilitres
 *  - "pc" : pièces (œufs, bananes, tortillas, cubes de bouillon…)
 *
 * Toutes les quantités de recette sont exprimées PAR PORTION dans l'unité
 * de base de l'ingrédient.
 */

export type Unit = "g" | "ml" | "pc";

export type Equipment = "plaques" | "four" | "micro-ondes" | "air-fryer";

export type MealSlot = "petit-dejeuner" | "dejeuner" | "diner";

/** Type de recette : petit-déjeuner ou plat principal (déjeuner / dîner). */
export type RecipeKind = "petit-dejeuner" | "plat";

export type Diet = "omnivore" | "sans-porc" | "pescetarien" | "vegetarien" | "vegan";

export type Allergen =
  | "gluten"
  | "lactose"
  | "oeuf"
  | "arachide"
  | "fruits-a-coque"
  | "soja"
  | "poisson"
  | "sesame"
  | "moutarde"
  | "celeri";

/** Origine de l'ingrédient, utilisée pour déduire la compatibilité avec un régime. */
export type IngredientOrigin = "vegetal" | "laitier" | "oeuf" | "poisson" | "viande" | "porc";

export type IngredientCategory =
  | "fruits-legumes"
  | "feculents"
  | "proteines"
  | "produits-laitiers"
  | "conserves"
  | "surgeles"
  | "boulangerie"
  | "epicerie"
  | "condiments";

export type Storage = "placard" | "frais" | "surgele";

export type Ingredient = {
  id: string;
  name: string;
  category: IngredientCategory;
  unit: Unit;
  /** Conditionnement standard vendu en magasin. */
  pack: {
    size: number;
    label: string;
    /** Prix INDICATIF (estimation) en euros pour un conditionnement. */
    price: number;
  };
  /** kcal pour 100 g / 100 ml, ou par pièce si unit = "pc". Valeurs approximatives. */
  kcal: number;
  origin: IngredientOrigin;
  allergens: Allergen[];
  storage: Storage;
  /** Se gâte vite une fois acheté (le reste non utilisé est considéré comme du gaspillage). */
  perishable: boolean;
  /** Basique de placard proposé par défaut comme « déjà à la maison » (sel, poivre, huile, sucre). */
  pantry?: boolean;
  /** Libellé des pièces pour l'affichage (ex. { one: "œuf", many: "œufs" }). */
  pieceLabel?: { one: string; many: string };
};

export type RecipeIngredient = {
  id: string;
  /** Quantité par portion, dans l'unité de base de l'ingrédient. */
  qty: number;
  /** Assaisonnement facultatif : non compté dans le coût ni la liste de courses. */
  optional?: boolean;
};

export type Recipe = {
  id: string;
  slug: string;
  name: string;
  description: string;
  kind: RecipeKind;
  emoji: string;
  /** Teinte (0-360) de l'illustration. */
  hue: number;
  /** Temps total de préparation + cuisson, en minutes. */
  prepMinutes: number;
  difficulty: 1 | 2 | 3;
  /**
   * Équipements permettant de réaliser la recette (il en faut AU MOINS UN).
   * Tableau vide = aucun équipement de cuisson nécessaire.
   */
  equipment: Equipment[];
  ingredients: RecipeIngredient[];
  steps: string[];
  /** Se conserve 2-3 jours au frais : adapté au meal prep. */
  mealPrep?: boolean;
  /** Plat principal qui se mange froid (salade, sandwich, wrap…), facile à emporter sans micro-ondes. */
  cold?: boolean;
  tips?: string;
  /** Recette créée par l'utilisateur (« Mes recettes ») : identifiant « perso-xxxxxxxxxx ». */
  custom?: boolean;
};

/**
 * Préférence chaud / froid pour les plats principaux (déjeuner et dîner) :
 *  - "chaud" : plats chauds de préférence (hiver) ;
 *  - "froid-midi" : froid à emporter le midi, chaud le soir ;
 *  - "froid" : plats froids de préférence (été) ;
 *  - "indifferent" : aucune préférence.
 */
export type MealTemperature = "chaud" | "froid-midi" | "froid" | "indifferent";

export type GeneratorInput = {
  budget: number;
  people: number;
  slots: MealSlot[];
  equipment: Equipment[];
  /** Temps maximum de préparation par repas, en minutes. */
  maxPrepMinutes: number;
  diet: Diet;
  allergens: Allergen[];
  /** Ingrédients exclus (ids du catalogue). */
  excludedIngredients: string[];
  /** Enseignes préférées (stockées pour l'intégration future des prix magasins). */
  stores: string[];
  /**
   * Ingrédients que l'utilisateur a déjà chez lui (ids du catalogue) :
   * ils ne sont pas ajoutés au panier. Par défaut : huile, sel, poivre, sucre.
   */
  pantry: string[];
  /** Préférence chaud / froid. Absente (anciens profils) = aucune préférence. */
  temperature?: MealTemperature;
  /**
   * Produits déjà disponibles (frigo, placard, congélateur) avec leur quantité,
   * dans l'unité de base de l'ingrédient. Le menu est construit pour les utiliser
   * en priorité ; seule la quantité manquante est ajoutée aux courses.
   */
  stock?: StockItem[];
  /**
   * Restes du lendemain : chaque dîner est cuisiné en double et la 2e moitié
   * sert de déjeuner le lendemain (rien à cuisiner le midi).
   */
  leftovers?: boolean;
  /** Recettes aimées (favoris) : le générateur les propose plus souvent. */
  likedRecipes?: string[];
  /** Recettes refusées : jamais proposées. */
  dislikedRecipes?: string[];
  /** Nombre de jours du menu (mode « fin de mois ») ; absent = 7. */
  days?: number;
  /** Composition du foyer (mode famille) : fixe les portions et cumule les allergies. */
  members?: HouseholdMember[];
  /**
   * Recettes personnelles de l'utilisateur, utilisables par le générateur. Leur définition
   * complète voyage avec le menu : un menu reste lisible même si la recette est supprimée.
   */
  customRecipes?: Recipe[];
  /** Mois en cours (1-12) : favorise les fruits et légumes de saison. Absent = sans saison. */
  month?: number;
};

export type StockItem = { id: string; qty: number };

/**
 * Membre du foyer (mode famille). Pas de prénom : seulement la tranche d'âge,
 * qui fixe la taille de portion, et ses allergies.
 *  - "adulte" et "ado" : 1 portion ;
 *  - "enfant" (6-11 ans) : 3/4 de portion ;
 *  - "petit" (3-5 ans) : 1/2 portion.
 */
export type MemberKind = "adulte" | "ado" | "enfant" | "petit";
export type HouseholdMember = { kind: MemberKind; allergens: Allergen[] };

export type PlannedMeal = {
  /** 0 = lundi … 6 = dimanche */
  day: number;
  slot: MealSlot;
  recipeId: string;
  servings: number;
};

export type PlanSummary = {
  budget: number;
  /** Montant du panier de courses (conditionnements entiers). */
  shoppingTotal: number;
  /** Coût des quantités réellement consommées dans les repas. */
  mealsTotal: number;
  /** Valeur des produits achetés mais non consommés (restes en stock). */
  leftoverValue: number;
  mealCount: number;
  overBudget: boolean;
};

export type WeeklyPlan = {
  id: string;
  createdAt: string;
  /** Lundi de la semaine concernée, format YYYY-MM-DD. */
  weekStart: string;
  input: GeneratorInput;
  meals: PlannedMeal[];
  seed: number;
  summary: PlanSummary;
  /** Identifiant distant (Supabase) si le plan est synchronisé. */
  remoteId?: string;
  /** Montant réellement payé en caisse (saisi après les courses). */
  actualSpent?: number | null;
};

/** Prix personnalisés par l'utilisateur : prix d'un conditionnement, par id d'ingrédient. */
export type PriceOverrides = Record<string, number>;
