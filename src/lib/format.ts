import type { Ingredient, MealSlot } from "./domain/types";

const euroFmt = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const euroShortFmt = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

/** 12,5 → « 12,50 € » */
export function euro(n: number): string {
  return euroFmt.format(n);
}

/** 25 → « 25 € » (sans décimales si entier) */
export function euroRound(n: number): string {
  return Number.isInteger(n) ? euroShortFmt.format(n) : euroFmt.format(n);
}

/** Variation signée : « +0,40 € » / « −1,20 € » */
export function euroDelta(n: number): string {
  if (Math.abs(n) < 0.005) return "±0,00 €";
  return `${n > 0 ? "+" : "−"}${euroFmt.format(Math.abs(n))}`;
}

const FRACTIONS: [number, string][] = [
  [0.25, "¼"],
  [0.33, "⅓"],
  [0.5, "½"],
  [0.66, "⅔"],
  [0.75, "¾"],
];

function prettyNumber(n: number): string {
  const whole = Math.floor(n + 1e-9);
  const frac = n - whole;
  if (frac < 0.05) return String(whole);
  const match = FRACTIONS.find(([v]) => Math.abs(v - frac) < 0.05);
  if (match) return whole === 0 ? match[1] : `${whole} ${match[1]}`;
  return n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
}

/** Formate une quantité dans l'unité de l'ingrédient : « 110 g », « 1,2 kg », « ½ banane ». */
export function formatQty(qty: number, ing: Pick<Ingredient, "unit" | "pieceLabel" | "name">): string {
  if (ing.unit === "pc") {
    const label = ing.pieceLabel ?? { one: "pièce", many: "pièces" };
    return `${prettyNumber(qty)} ${qty > 1.05 ? label.many : label.one}`;
  }
  const big = ing.unit === "g" ? "kg" : "L";
  if (qty >= 1000) return `${(qty / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} ${big}`;
  if (qty < 1) return `${qty.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} ${ing.unit}`;
  return `${Math.round(qty)} ${ing.unit}`;
}

export function formatMinutes(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m}` : `${h} h`;
}

export const DAY_NAMES = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
export const DAY_SHORT = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
/** Abréviations anglaises, utilisées quand la traduction automatique est active (Google les traduit mal). */
export const DAY_SHORT_EN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const SLOT_LABELS: Record<MealSlot, string> = {
  "petit-dejeuner": "Petit-déjeuner",
  dejeuner: "Déjeuner",
  diner: "Dîner",
};

export function pluralize(n: number, one: string, many: string): string {
  return `${n} ${n > 1 ? many : one}`;
}
