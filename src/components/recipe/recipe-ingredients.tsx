"use client";

import { Minus, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { getIngredient, packPrice } from "@/lib/catalog";
import type { Recipe } from "@/lib/domain/types";
import { euro, formatQty } from "@/lib/format";
import { useAppStore, useHydrated } from "@/lib/store/app-store";

/** Liste d'ingrédients avec choix du nombre de portions (pré-rempli via ?portions=). */
export function RecipeIngredients({ recipe }: { recipe: Recipe }) {
  const params = useSearchParams();
  const initial = Math.min(8, Math.max(1, Number(params.get("portions")) || 1));
  const [portions, setPortions] = useState(initial);
  const hydrated = useHydrated();
  const storedOverrides = useAppStore((s) => s.priceOverrides);
  // Les prix personnalisés ne sont appliqués qu'après hydratation (évite un écart avec le rendu serveur).
  const overrides = hydrated ? storedOverrides : undefined;

  const total = recipe.ingredients
    .filter((ri) => !ri.optional)
    .reduce((sum, ri) => {
      const ing = getIngredient(ri.id);
      return sum + (ri.qty * portions * packPrice(ing, overrides)) / ing.pack.size;
    }, 0);

  return (
    <div className="rounded-2xl bg-card p-5 ring-1 ring-border">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Ingrédients</h2>
        <div className="flex items-center gap-2 rounded-full border p-1" role="group" aria-label="Nombre de portions">
          <button
            type="button"
            onClick={() => setPortions((p) => Math.max(1, p - 1))}
            disabled={portions <= 1}
            className="flex size-8 items-center justify-center rounded-full hover:bg-muted disabled:opacity-40"
            aria-label="Retirer une portion"
          >
            <Minus className="size-3.5" />
          </button>
          <span className="tabular min-w-20 text-center text-sm" aria-live="polite">
            {portions} portion{portions > 1 ? "s" : ""}
          </span>
          <button
            type="button"
            onClick={() => setPortions((p) => Math.min(8, p + 1))}
            disabled={portions >= 8}
            className="flex size-8 items-center justify-center rounded-full hover:bg-muted disabled:opacity-40"
            aria-label="Ajouter une portion"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
      </div>
      <ul className="mt-4 divide-y">
        {recipe.ingredients.map((ri) => {
          const ing = getIngredient(ri.id);
          return (
            <li key={ri.id} className="flex items-baseline justify-between gap-3 py-2.5 text-sm">
              <span>
                {ing.name}
                {ri.optional && <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">facultatif</span>}
              </span>
              <span className="tabular shrink-0 font-medium">{formatQty(ri.qty * portions, ing)}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 border-t pt-3 text-sm">
        Coût estimé : <span className="tabular font-semibold">{euro(total)}</span>
        <span className="text-muted-foreground"> pour {portions} portion{portions > 1 ? "s" : ""} (prix indicatifs, au prorata)</span>
      </p>
    </div>
  );
}
