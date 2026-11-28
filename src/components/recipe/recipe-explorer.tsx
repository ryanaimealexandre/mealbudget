"use client";

import { Heart, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Chip } from "@/components/planner/preferences-form";
import { Input } from "@/components/ui/input";
import { RECIPES, recipeFacts } from "@/lib/catalog";
import { STUDENT_FILTERS } from "@/lib/catalog/student-filters";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { useAppStore, useHydrated } from "@/lib/store/app-store";
import { RecipeCard } from "./recipe-card";

/** Filtres spéciaux (en plus des filtres « mode étudiant »). */
const FAVORITES = "favoris";
const COLD = "froid";

const KIND_FILTERS = [
  { id: "tous", label: "Tout" },
  { id: "petit-dejeuner", label: "Petits-déjeuners" },
  { id: "plat", label: "Plats" },
] as const;

export function RecipeExplorer({ defaultFilter }: { defaultFilter?: string }) {
  const filters = STUDENT_FILTERS;
  const [active, setActive] = useState<string | null>(defaultFilter ?? null);
  const [kind, setKind] = useState<(typeof KIND_FILTERS)[number]["id"]>("tous");
  const [query, setQuery] = useState("");
  const hydrated = useHydrated();
  const favorites = useAppStore((s) => s.favorites);
  const t = useT();
  const fmt = useFmt();

  const withFacts = useMemo(() => RECIPES.map((r) => ({ r, f: recipeFacts(r) })), []);
  const current = filters.find((f) => f.id === active);
  const results = withFacts
    .filter(({ r }) => active !== FAVORITES || favorites.includes(r.id))
    .filter(({ r }) => active !== COLD || Boolean(r.cold))
    .filter(({ r, f }) => (current ? current.test(r, f) : true))
    .filter(({ r }) => kind === "tous" || r.kind === kind)
    .filter(({ r }) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      // Recherche dans les deux langues.
      return [r.name, r.description, fmt.recipeName(r), fmt.recipeDescription(r)].some((s) => s.toLowerCase().includes(q));
    })
    .sort((a, b) => a.f.costPerPortion - b.f.costPerPortion);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="recipe-search" className="sr-only">
            {t("Rechercher une recette")}
          </label>
          <Input id="recipe-search" placeholder={t("Rechercher une recette…")} value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
        </div>
        <div className="flex gap-2">
          {KIND_FILTERS.map((k) => (
            <Chip key={k.id} selected={kind === k.id} onClick={() => setKind(k.id)} className="min-h-9 px-3">
              {t(k.label)}
            </Chip>
          ))}
        </div>
      </div>
      <div className="-mx-4 overflow-x-auto px-4">
        <div className="flex w-max gap-2 pb-1">
          <Chip selected={active === null} onClick={() => setActive(null)} className="min-h-9 px-3">
            {t("Toutes")}
          </Chip>
          <Chip selected={active === FAVORITES} onClick={() => setActive(FAVORITES)} className="min-h-9 px-3">
            <Heart className="size-3.5 fill-current text-rose-500" aria-hidden="true" />
            {t("Mes favoris")}
            {hydrated && favorites.length > 0 ? ` (${favorites.length})` : ""}
          </Chip>
          <Chip selected={active === COLD} onClick={() => setActive(COLD)} className="min-h-9 px-3">
            🥗 {t("À emporter (froid)")}
          </Chip>
          {filters.map((f) => (
            <Chip key={f.id} selected={active === f.id} onClick={() => setActive(f.id)} className="min-h-9 px-3">
              {t(f.label)}
            </Chip>
          ))}
        </div>
      </div>
      {current?.description && <p className="text-sm text-muted-foreground">{t(current.description)}</p>}
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {t(results.length > 1 ? "{count} recettes · triées du moins cher au plus cher" : "{count} recette · triées du moins cher au plus cher", { count: results.length })}
      </p>
      {results.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          {active === FAVORITES
            ? t("Aucun favori pour l'instant : touche le cœur d'une recette pour la retrouver ici.")
            : t("Aucune recette ne correspond à ces filtres.")}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {results.map(({ r }) => (
            <RecipeCard key={r.id} recipe={r} />
          ))}
        </div>
      )}
    </div>
  );
}
