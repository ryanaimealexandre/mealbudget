import type { Recipe } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

/** Couleurs « primeur » des vignettes. */
const TILE_COLORS = ["#ffb3c7", "#ffc9a8", "#ffd36b", "#cde8b5", "#a8ddf5", "#d9c8f5"];

/**
 * Couleur stable d'une recette, tirée d'un hachage de son pictogramme et de sa teinte
 * (identique en français et en anglais). La teinte seule donnait presque toujours du rose.
 */
function tileColor(emoji: string, hue: number): string {
  let x = 2166136261;
  for (const c of `${emoji}${hue}`) {
    x ^= c.codePointAt(0) ?? 0;
    x = Math.imul(x, 16777619) >>> 0;
  }
  return TILE_COLORS[x % TILE_COLORS.length];
}

/**
 * Illustration d'une recette : une vignette colorée cerclée d'encre et un pictogramme.
 * Volontairement illustrative (pas une photo du plat réel) : aucune image
 * trompeuse, aucune dépendance à une banque d'images payante.
 */
export function RecipeVisual({
  recipe,
  className,
  size = "md",
}: {
  recipe: Pick<Recipe, "emoji" | "hue" | "name">;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const h = recipe.hue;
  return (
    <div
      role="img"
      aria-label={`Illustration : ${recipe.name}`}
      className={cn(
        "relative flex items-center justify-center overflow-hidden ring-[1.5px] ring-ink",
        size === "sm" && "size-12 rounded-2xl text-2xl",
        size === "md" && "aspect-[4/3] w-full rounded-2xl text-5xl",
        size === "lg" && "aspect-[16/10] w-full rounded-2xl text-7xl sm:text-8xl",
        className,
      )}
      style={{ background: tileColor(recipe.emoji, h) }}
    >
      <span aria-hidden="true" className="absolute -right-6 -bottom-8 size-28 rounded-full bg-white/30" />
      <span aria-hidden="true" className="relative drop-shadow-sm">
        {recipe.emoji}
      </span>
    </div>
  );
}
