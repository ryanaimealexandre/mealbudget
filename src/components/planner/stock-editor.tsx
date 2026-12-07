"use client";

import { Plus, Search, Trash2, X } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { getIngredient, INGREDIENTS } from "@/lib/catalog";
import type { Ingredient, StockItem } from "@/lib/domain/types";
import { INGREDIENTS_EN } from "@/lib/i18n/en/catalog-en";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { cn } from "@/lib/utils";

/** Produits proposables dans le stock : tout sauf les basiques déjà gérés à part (sel, huile…). */
const STOCKABLE = INGREDIENTS.filter((i) => !i.pantry).sort((a, b) => a.name.localeCompare(b.name, "fr"));

/** Suggestions affichées sans recherche : les produits frais d'abord (ce qu'on a le plus peur de gâcher). */
const SUGGESTED = [...STOCKABLE].sort((a, b) => Number(b.perishable) - Number(a.perishable) || a.name.localeCompare(b.name, "fr"));

/** Recherche tolérante : sans accents, « œ » = « oe » (« oeuf » trouve « Œufs »). */
function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

function unitLabel(ing: Ingredient, qty: number, en: boolean): string {
  if (ing.unit !== "pc") return ing.unit;
  const label = en ? (INGREDIENTS_EN[ing.id]?.piece ?? { one: "piece", many: "pieces" }) : (ing.pieceLabel ?? { one: "pièce", many: "pièces" });
  return qty > 1 ? label.many : label.one;
}

/** Quantité proposée à l'ajout : un conditionnement standard (500 g de pâtes, 6 œufs…). */
function defaultQty(ing: Ingredient): number {
  return ing.pack.size;
}

/**
 * Éditeur « Ce que j'ai déjà » : produits disponibles avec leur quantité.
 * Le générateur construit le menu pour les utiliser en priorité.
 */
export function StockEditor({ value, onChange }: { value: StockItem[]; onChange: (stock: StockItem[]) => void }) {
  const id = useId();
  const [search, setSearch] = useState("");
  const inStock = useMemo(() => new Set(value.map((s) => s.id)), [value]);
  const t = useT();
  const f = useFmt();
  const en = f.locale === "en";

  const suggestions = useMemo(() => {
    const q = normalize(search.trim());
    // Recherche dans les deux langues (« egg » comme « œuf »).
    const matches = (i: Ingredient) => normalize(i.name).includes(q) || normalize(f.ingredientName(i.id)).includes(q);
    const pool = (q ? STOCKABLE.filter(matches) : SUGGESTED).filter((i) => !inStock.has(i.id));
    return pool.slice(0, q ? 30 : 18);
  }, [search, inStock, f]);

  const add = (ing: Ingredient) => {
    onChange([...value, { id: ing.id, qty: defaultQty(ing) }]);
    setSearch("");
  };
  const update = (ingredientId: string, qty: number) =>
    onChange(value.map((s) => (s.id === ingredientId ? { ...s, qty } : s)));
  const remove = (ingredientId: string) => onChange(value.filter((s) => s.id !== ingredientId));

  return (
    <div className="space-y-4">
      {value.length > 0 && (
        <ul className="divide-y rounded-2xl border-[1.5px] border-ink bg-card" aria-label={t("Produits déjà disponibles")}>
          {value.map((s) => {
            const ing = getIngredient(s.id);
            const step = ing.unit === "pc" ? 1 : ing.pack.size >= 500 ? 50 : 10;
            return (
              <li key={s.id} className="flex items-center gap-3 px-3 py-2">
                <span className="min-w-0 flex-1 truncate text-sm font-medium">
                  {f.ingredientName(ing.id)}
                  {ing.perishable && <span className="ml-2 text-xs font-normal text-brand-500">{t("à utiliser vite")}</span>}
                </span>
                <label htmlFor={`${id}-${s.id}`} className="sr-only">
                  {t("Quantité de {name}", { name: f.ingredientName(ing.id) })}
                </label>
                <Input
                  id={`${id}-${s.id}`}
                  type="number"
                  inputMode="decimal"
                  min={step}
                  step={step}
                  value={s.qty}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v) && v > 0) update(s.id, Math.min(v, 100_000));
                  }}
                  className="tabular h-9 w-24 text-right"
                />
                <span className="w-16 text-xs text-muted-foreground">{unitLabel(ing, s.qty, en)}</span>
                <button
                  type="button"
                  onClick={() => remove(s.id)}
                  className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label={t("Retirer {name}", { name: f.ingredientName(ing.id) })}
                >
                  <X className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <label htmlFor={`${id}-search`} className="sr-only">
          {t("Ajouter un produit que tu as déjà")}
        </label>
        <Input
          id={`${id}-search`}
          placeholder={t("Ajouter un produit (ex. pâtes, œufs, carottes)…")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>
      <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto pr-1">
        {suggestions.map((ing) => (
          <button
            key={ing.id}
            type="button"
            onClick={() => add(ing)}
            className={cn(
              "inline-flex min-h-9 items-center gap-1 rounded-full border border-dashed px-3 text-sm transition-colors",
              "border-border bg-card hover:border-brand-300 hover:bg-brand-50",
            )}
          >
            <Plus className="size-3.5" aria-hidden="true" />
            {f.ingredientName(ing.id)}
          </button>
        ))}
        {suggestions.length === 0 && <p className="text-sm text-muted-foreground">{t("Aucun produit trouvé.")}</p>}
      </div>

      {value.length > 0 && (
        <button
          type="button"
          onClick={() => onChange([])}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <Trash2 className="size-3.5" />
          {t("Vider la liste (après tes courses ou quand tout est utilisé)")}
        </button>
      )}
    </div>
  );
}
