"use client";

import { useCallback, useState } from "react";
import { useAccount } from "../account/account-provider";
import { LIMITS } from "../billing/plans";
import type { GeneratorInput, PlannedMeal, PlanSummary, WeeklyPlan } from "../domain/types";
import { MAX_CUSTOM_RECIPES, useAppStore, weeklyUsage } from "../store/app-store";

type GenerateResponse = {
  meals: PlannedMeal[];
  summary: PlanSummary;
  warnings: string[];
  seed: number;
  weekStart: string;
  remoteId: string | null;
};

/**
 * Ajoute au menu les goûts de l'utilisateur (favoris, plats refusés), ses recettes perso
 * (le serveur applique la limite de l'offre) et le mois en cours (produits de saison).
 */
export function withTastes(input: GeneratorInput): GeneratorInput {
  const { favorites, profile, customRecipes } = useAppStore.getState();
  return {
    ...input,
    likedRecipes: favorites.slice(0, 300),
    dislikedRecipes: (profile.dislikedRecipes ?? input.dislikedRecipes ?? []).slice(0, 300),
    customRecipes: customRecipes.slice(0, MAX_CUSTOM_RECIPES),
    month: new Date().getMonth() + 1,
  };
}

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Génération d'un menu via l'API. Gère le chargement, les erreurs et la
 * limite de l'offre gratuite (côté client pour les visiteurs, côté serveur
 * pour les comptes connectés).
 */
export function useGeneratePlan() {
  const account = useAccount();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitReached, setLimitReached] = useState(false);

  const generate = useCallback(
    async (input: GeneratorInput): Promise<{ plan: WeeklyPlan; warnings: string[] } | null> => {
      const store = useAppStore.getState();
      setError(null);
      setLimitReached(false);

      // Visiteur sans compte : limite appliquée localement.
      if (!account.user && account.tier === "free") {
        const used = weeklyUsage(store.usage).generations;
        if (used >= LIMITS.free.generationsPerWeek) {
          setLimitReached(true);
          return null;
        }
      }

      setLoading(true);
      const tasted = withTastes(input);
      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input: tasted, overrides: store.priceOverrides }),
        });
        const data = (await res.json().catch(() => ({}))) as Partial<GenerateResponse> & { error?: string; code?: string };
        if (res.status === 402) {
          setLimitReached(true);
          return null;
        }
        if (!res.ok || !data.meals || !data.summary) {
          setError(data.error ?? "La génération a échoué. Réessaie dans un instant.");
          return null;
        }
        const plan: WeeklyPlan = {
          id: newId(),
          createdAt: new Date().toISOString(),
          weekStart: data.weekStart ?? "",
          input: tasted,
          meals: data.meals,
          seed: data.seed ?? 0,
          summary: data.summary,
          remoteId: data.remoteId ?? undefined,
        };
        store.addPlan(plan);
        store.recordGeneration();
        return { plan, warnings: data.warnings ?? [] };
      } catch {
        setError("Impossible de joindre le serveur. Vérifie ta connexion et réessaie.");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [account.user, account.tier],
  );

  return { generate, loading, error, limitReached, setLimitReached };
}
