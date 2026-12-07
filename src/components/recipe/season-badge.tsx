"use client";

import { Leaf } from "lucide-react";
import { isSeasonalRecipe } from "@/lib/catalog/seasons";
import type { Recipe } from "@/lib/domain/types";
import { useT } from "@/lib/i18n/use-locale";
import { useHydrated } from "@/lib/store/app-store";
import { cn } from "@/lib/utils";

/**
 * Badge « de saison » : affiché après hydratation seulement, car le mois dépend de
 * l'appareil (les pages du catalogue sont générées à l'avance, à une autre date).
 */
export function SeasonBadge({ recipe, className }: { recipe: Pick<Recipe, "ingredients">; className?: string }) {
  const hydrated = useHydrated();
  const t = useT();
  if (!hydrated || !isSeasonalRecipe(recipe, new Date().getMonth() + 1)) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-basil/15 px-2 py-0.5 text-[11px] font-bold text-foreground ring-1 ring-basil/40",
        className,
      )}
    >
      <Leaf className="size-3 text-basil" aria-hidden="true" />
      {t("de saison")}
    </span>
  );
}
