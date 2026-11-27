import type { Recipe } from "../domain/types";
import type { RecipeFacts } from "./index";

export type ExplorerFilter = {
  id: string;
  label: string;
  description?: string;
  test: (r: Recipe, f: RecipeFacts) => boolean;
};

/** Filtres du mode étudiant (aussi utilisés par le catalogue). */
export const STUDENT_FILTERS: ExplorerFilter[] = [
  { id: "moins-1", label: "Moins de 1 €", description: "Coût estimé par portion inférieur à 1 €.", test: (_r, f) => f.costPerPortion < 1 },
  { id: "moins-2", label: "Moins de 2 €", description: "Coût estimé par portion inférieur à 2 €.", test: (_r, f) => f.costPerPortion < 2 },
  { id: "moins-3", label: "Repas à moins de 3 €", description: "Plats principaux à moins de 3 € la portion.", test: (r, f) => r.kind === "plat" && f.costPerPortion < 3 },
  { id: "micro-ondes", label: "Au micro-ondes", description: "Réalisables avec un simple micro-ondes (ou sans cuisson).", test: (_r, f) => f.microwave },
  { id: "sans-four", label: "Sans four", description: "Aucun four nécessaire.", test: (_r, f) => f.withoutOven },
  { id: "5-ingredients", label: "5 ingrédients max", description: "5 ingrédients au maximum, hors sel, poivre, huile et assaisonnements facultatifs.", test: (_r, f) => f.ingredientCount <= 5 },
  { id: "meal-prep", label: "Meal prep", description: "À cuisiner en grande quantité : se garde 2 à 3 jours au frais.", test: (r) => Boolean(r.mealPrep) },
  { id: "longue-conservation", label: "Longue conservation", description: "Uniquement des produits de placard ou surgelés.", test: (_r, f) => f.shelfStable },
];
