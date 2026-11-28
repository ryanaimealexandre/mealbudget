/**
 * Les avertissements du moteur sont produits en français (avec un montant).
 * Cette fonction les retraduit à l'affichage, montant compris.
 */
export const BUDGET_WARNING =
  "Avec tes critères, le panier le plus économique trouvé dépasse ton budget de {amount}. Pistes : indiquer les produits que tu as déjà, retirer un repas par jour, autoriser plus d'équipements ou de temps.";

export function translateWarning(
  warning: string,
  t: (text: string, params?: Record<string, string | number>) => string,
  euro: (n: number) => string,
): string {
  const m = warning.match(/dépasse ton budget de ([\d\s]+,\d{2}) €/);
  if (m) return t(BUDGET_WARNING, { amount: euro(Number(m[1].replace(/\s/g, "").replace(",", "."))) });
  return t(warning);
}
