"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/lib/account/account-provider";
import { useUpdateProfile } from "@/lib/actions/use-update-profile";
import { useT } from "@/lib/i18n/use-locale";
import { useAppStore, useHydrated } from "@/lib/store/app-store";
import { pushFavoritesDebounced } from "@/lib/sync/cloud";
import { cn } from "@/lib/utils";

/** Bouton cœur : ajoute ou retire une recette des favoris (local + compte si connecté). */
export function FavoriteButton({
  recipeId,
  recipeName,
  variant = "icon",
  className,
}: {
  recipeId: string;
  recipeName: string;
  variant?: "icon" | "label";
  className?: string;
}) {
  const hydrated = useHydrated();
  const isFavorite = useAppStore((s) => s.favorites.includes(recipeId));
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const { user } = useAccount();
  const updateProfile = useUpdateProfile();
  const active = hydrated && isFavorite;
  const t = useT();

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(recipeId);
    if (user) pushFavoritesDebounced();
    // Aimer un plat annule un éventuel « je n'aime pas ».
    if (!active && useAppStore.getState().profile.dislikedRecipes?.includes(recipeId)) {
      updateProfile((p) => ({ ...p, dislikedRecipes: (p.dislikedRecipes ?? []).filter((id) => id !== recipeId) }));
    }
    toast.success(active ? t("Retirée de tes favoris") : t("Ajoutée à tes favoris"), { duration: 1800 });
  };

  const label = active ? t("Retirer {name} des favoris", { name: recipeName }) : t("Ajouter {name} aux favoris", { name: recipeName });

  if (variant === "label") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        aria-label={label}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors",
          active ? "border-rose-200 bg-rose-50 text-rose-700" : "border-border bg-card hover:bg-muted",
          className,
        )}
      >
        <Heart className={cn("size-4", active && "fill-current")} aria-hidden="true" />
        {active ? t("Dans mes favoris") : t("Ajouter aux favoris")}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      title={active ? t("Retirer des favoris") : t("Ajouter aux favoris")}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full bg-card/90 shadow-hard-sm ring-[1.5px] ring-ink backdrop-blur transition hover:scale-105",
        active ? "text-rose-600" : "text-muted-foreground hover:text-rose-600",
        className,
      )}
    >
      <Heart className={cn("size-[18px]", active && "fill-current")} aria-hidden="true" />
    </button>
  );
}
