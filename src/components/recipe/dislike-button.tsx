"use client";

import { ThumbsDown } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/lib/account/account-provider";
import { useUpdateProfile } from "@/lib/actions/use-update-profile";
import { useT } from "@/lib/i18n/use-locale";
import { useAppStore, useHydrated } from "@/lib/store/app-store";
import { pushFavoritesDebounced } from "@/lib/sync/cloud";
import { cn } from "@/lib/utils";

/**
 * « Je n'aime pas » : la recette n'est plus jamais proposée par le générateur.
 * `onDisliked` permet de proposer aussitôt un remplacement.
 */
export function DislikeButton({
  recipeId,
  recipeName,
  onDisliked,
  className,
}: {
  recipeId: string;
  recipeName: string;
  onDisliked?: () => void;
  className?: string;
}) {
  const hydrated = useHydrated();
  const disliked = useAppStore((s) => Boolean(s.profile.dislikedRecipes?.includes(recipeId)));
  const isFavorite = useAppStore((s) => s.favorites.includes(recipeId));
  const updateProfile = useUpdateProfile();
  const { user } = useAccount();
  const t = useT();
  const active = hydrated && disliked;

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    updateProfile((p) => {
      const list = p.dislikedRecipes ?? [];
      return { ...p, dislikedRecipes: active ? list.filter((id) => id !== recipeId) : [recipeId, ...list].slice(0, 300) };
    });
    if (active) {
      toast.success(t("Ce plat pourra de nouveau t'être proposé."), { duration: 1800 });
      return;
    }
    // Un plat refusé ne peut pas rester en favori.
    if (isFavorite) {
      useAppStore.getState().toggleFavorite(recipeId);
      if (user) pushFavoritesDebounced();
    }
    toast.success(t("On ne te proposera plus ce plat."), {
      duration: 5000,
      action: onDisliked ? { label: t("Remplacer"), onClick: onDisliked } : undefined,
    });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? t("Ne plus refuser {name}", { name: recipeName }) : t("Je n'aime pas {name}", { name: recipeName })}
      title={active ? t("Ne plus refuser ce plat") : t("Je n'aime pas : ne plus me le proposer")}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full bg-card/90 shadow-hard-sm ring-[1.5px] ring-ink backdrop-blur transition hover:scale-105",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      <ThumbsDown className={cn("size-[17px]", active && "fill-current")} aria-hidden="true" />
    </button>
  );
}
