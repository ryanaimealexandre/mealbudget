import type { Recipe } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

/**
 * Illustration d'une recette : un dégradé teinté et un pictogramme.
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
        "relative flex items-center justify-center overflow-hidden",
        size === "sm" && "size-12 rounded-xl text-2xl",
        size === "md" && "aspect-[4/3] w-full rounded-xl text-5xl",
        size === "lg" && "aspect-[16/10] w-full rounded-2xl text-7xl sm:text-8xl",
        className,
      )}
      style={{
        background: `radial-gradient(120% 90% at 20% 15%, hsl(${h} 70% 92%) 0%, hsl(${(h + 25) % 360} 55% 84%) 55%, hsl(${(h + 40) % 360} 45% 76%) 100%)`,
      }}
    >
      <span
        aria-hidden="true"
        className="absolute -right-6 -bottom-8 size-28 rounded-full opacity-40"
        style={{ background: `hsl(${(h + 60) % 360} 60% 88%)` }}
      />
      <span aria-hidden="true" className="relative drop-shadow-sm">
        {recipe.emoji}
      </span>
    </div>
  );
}
