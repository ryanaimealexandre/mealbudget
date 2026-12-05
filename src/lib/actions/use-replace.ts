"use client";

import { useCallback } from "react";
import { useAccount } from "../account/account-provider";
import { LIMITS } from "../billing/plans";
import type { WeeklyPlan } from "../domain/types";
import { replaceMeal, type ReplacementOption } from "../engine";
import { useAppStore, weeklyUsage } from "../store/app-store";
import { pushPlanMeals } from "../sync/cloud";
import { withTastes } from "./use-generate";

export type FetchOptionsResult =
  | { ok: true; options: ReplacementOption[] }
  | { ok: false; limit: boolean; error: string };

/** Remplacement d'un repas : propositions (API) puis application locale + synchronisation. */
export function useMealReplacement(plan: WeeklyPlan | null) {
  const account = useAccount();

  /** Le quota de remplacements gratuits est-il épuisé (visiteur sans compte) ? */
  const guestLimitReached = useCallback(() => {
    if (account.user || account.tier === "premium") return false;
    return weeklyUsage(useAppStore.getState().usage).replacements >= LIMITS.free.replacementsPerWeek;
  }, [account.user, account.tier]);

  const fetchOptions = useCallback(
    async (mealIndex: number): Promise<FetchOptionsResult> => {
      if (!plan) return { ok: false, limit: false, error: "Aucun menu." };
      if (guestLimitReached()) return { ok: false, limit: true, error: "" };
      try {
        const res = await fetch("/api/replace", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: withTastes(plan.input),
            meals: plan.meals,
            mealIndex,
            overrides: useAppStore.getState().priceOverrides,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { options?: ReplacementOption[]; error?: string };
        if (res.status === 402) return { ok: false, limit: true, error: data.error ?? "" };
        if (!res.ok || !data.options) return { ok: false, limit: false, error: data.error ?? "Impossible de charger les alternatives." };
        return { ok: true, options: data.options };
      } catch {
        return { ok: false, limit: false, error: "Impossible de joindre le serveur. Réessaie." };
      }
    },
    [plan, guestLimitReached],
  );

  const apply = useCallback(
    async (mealIndex: number, recipeId: string) => {
      if (!plan) return;
      const store = useAppStore.getState();
      const meals = replaceMeal(plan.meals, mealIndex, recipeId, plan.input);
      store.updateMeals(plan.id, meals);
      store.recordReplacement();
      const updated = useAppStore.getState().plans.find((p) => p.id === plan.id);
      if (updated?.remoteId && account.user) {
        void fetch("/api/replace", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input: plan.input, meals, mealIndex, commit: true }),
        }).catch(() => undefined);
        void pushPlanMeals(updated);
      }
    },
    [plan, account.user],
  );

  return { fetchOptions, apply, guestLimitReached };
}
