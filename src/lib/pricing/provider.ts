import { getIngredient, packPrice } from "../catalog";
import type { PriceOverrides } from "../domain/types";

/**
 * Architecture des prix.
 *
 * Aujourd'hui : prix INDICATIFS du catalogue, éventuellement remplacés par
 * les prix saisis par l'utilisateur (PriceOverrides).
 *
 * Demain : un `StorePriceProvider` pourra fournir des prix par enseigne
 * (Lidl, Aldi…) issus d'une source autorisée. Il suffira de produire un
 * objet PriceOverrides à partir de ce fournisseur : le moteur, la liste de
 * courses et l'interface fonctionnent déjà avec cette abstraction.
 */
export type PriceSource = "indicatif" | "utilisateur" | "enseigne";

export type PriceQuote = { ingredientId: string; packPrice: number; source: PriceSource; store?: string };

export interface PriceProvider {
  readonly id: string;
  /** Renvoie un prix par conditionnement, ou null si le produit est inconnu de ce fournisseur. */
  quote(ingredientId: string): PriceQuote | null;
}

export class IndicativePriceProvider implements PriceProvider {
  readonly id = "indicatif";
  constructor(private readonly userOverrides: PriceOverrides = {}) {}

  quote(ingredientId: string): PriceQuote {
    const ing = getIngredient(ingredientId);
    const custom = this.userOverrides[ingredientId];
    return {
      ingredientId,
      packPrice: packPrice(ing, this.userOverrides),
      source: custom !== undefined ? "utilisateur" : "indicatif",
    };
  }
}

/** Fusionne plusieurs fournisseurs (le premier qui répond l'emporte) en PriceOverrides pour le moteur. */
export function toOverrides(ingredientIds: string[], providers: PriceProvider[]): PriceOverrides {
  const out: PriceOverrides = {};
  for (const id of ingredientIds) {
    for (const p of providers) {
      const q = p.quote(id);
      if (q) {
        out[id] = q.packPrice;
        break;
      }
    }
  }
  return out;
}
