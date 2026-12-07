"use client";

import { ArrowRight, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { getIngredient } from "@/lib/catalog";
import type { Recipe } from "@/lib/domain/types";
import { euro, formatQty } from "@/lib/format";
import { recipeCost } from "@/lib/recipe-cost";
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
  const storedPantry = useAppStore((s) => s.profile.pantry);
  const cost = recipeCost(recipe, portions, overrides, hydrated ? storedPantry : undefined);
  const plural = portions > 1 ? "s" : "";

  return (
    <div className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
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
                {/* Séparateur pour les lecteurs d'écran et le copier-coller (« Riz long : 70 g »). */}
                <span className="sr-only"> : </span>
              </span>
              <span className="tabular shrink-0 font-medium">{formatQty(ri.qty * portions, ing)}</span>
            </li>
          );
        })}
      </ul>
      <dl className="mt-3 space-y-3 border-t pt-3 text-sm">
        <div>
          <dt className="text-muted-foreground">
            Coût des quantités utilisées ({portions} portion{plural})
          </dt>
          <dd>
            <span className="tabular font-semibold">{euro(cost.prorata)}</span>
            <span className="text-muted-foreground"> : vrai si le reste des produits sert à d&apos;autres repas.</span>
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Courses pour faire seulement cette recette</dt>
          <dd>
            <span className="tabular font-semibold">{euro(cost.basket)}</span>
            <span className="text-muted-foreground">
              {" "}
              : boîtes et sachets achetés en entier
              {cost.pantryUsed.length > 0 && <> ({cost.pantryUsed.map((id) => getIngredient(id).name.toLowerCase()).join(", ")} supposés déjà dans tes placards)</>}.
            </span>
          </dd>
        </div>
        {cost.leftovers.length > 0 && (
          <p className="text-muted-foreground">
            Il t&apos;en restera notamment{" "}
            {cost.leftovers
              .slice(0, 3)
              .map((l) => leftoverLabel(l.id, l.qty))
              .join(", ")}
            .
          </p>
        )}
      </dl>
      <Link
        href="/generateur"
        className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-secondary/70 px-3 py-2.5 text-sm font-medium text-secondary-foreground hover:bg-secondary"
      >
        Un menu de la semaine qui réutilise ces restes
        <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
      </Link>
      <p className="mt-2 text-xs text-muted-foreground">Prix indicatifs (supermarché discount), à vérifier en magasin.</p>
    </div>
  );
}

/** « 880 g d'épinards hachés surgelés », « 340 ml de lait de coco », « 2 œufs ». */
function leftoverLabel(id: string, qty: number): string {
  const ing = getIngredient(id);
  const amount = formatQty(qty, ing);
  if (ing.unit === "pc") return amount;
  const name = ing.name.toLowerCase();
  return `${amount} ${/^[aeiouyéèêàâîïôûh]/.test(name) ? "d'" : "de "}${name}`;
}
