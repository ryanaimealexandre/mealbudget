"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { isoWeekKey } from "../dates";
import { DEFAULT_INPUT } from "../domain/schemas";
import type { GeneratorInput, PlannedMeal, PriceOverrides, WeeklyPlan } from "../domain/types";
import { computePlanCosts } from "../engine/costing";
import { EMPTY_SHOPPING_STATE, type ShoppingUserState } from "../engine/shopping";

/**
 * État applicatif persistant (localStorage).
 *
 * C'est la source de vérité en mode local (sans compte). Quand l'utilisateur
 * est connecté et que Supabase est configuré, les plans sont aussi
 * synchronisés côté serveur (voir lib/sync).
 */

const MAX_PLANS = 52;

type Usage = { generations: Record<string, number>; replacements: Record<string, number> };

export type AppState = {
  profile: GeneratorInput;
  onboarded: boolean;
  plans: WeeklyPlan[];
  currentPlanId: string | null;
  shopping: Record<string, ShoppingUserState>;
  priceOverrides: PriceOverrides;
  usage: Usage;
  /** Profils alimentaires enregistrés (fonction Premium). */
  savedProfiles: SavedProfile[];
  /** Recettes favorites (identifiants du catalogue). */
  favorites: string[];

  setProfile: (profile: GeneratorInput) => void;
  completeOnboarding: () => void;
  addPlan: (plan: WeeklyPlan) => void;
  setCurrentPlan: (id: string) => void;
  updateMeals: (planId: string, meals: PlannedMeal[]) => void;
  setRemoteId: (planId: string, remoteId: string) => void;
  setActualSpent: (planId: string, amount: number | null) => void;
  deletePlan: (planId: string) => void;
  mergeRemotePlans: (plans: (WeeklyPlan & { shopping?: ShoppingUserState })[]) => void;

  toggleChecked: (planId: string, ingredientId: string) => void;
  setPacks: (planId: string, ingredientId: string, packs: number) => void;
  removeItem: (planId: string, ingredientId: string) => void;
  restoreItem: (planId: string, ingredientId: string) => void;
  resetShopping: (planId: string) => void;
  setShoppingState: (planId: string, state: ShoppingUserState) => void;

  setPriceOverride: (ingredientId: string, price: number | null) => void;
  recordGeneration: () => void;
  recordReplacement: () => void;
  saveProfileAs: (name: string, input: GeneratorInput) => void;
  deleteSavedProfile: (id: string) => void;
  toggleFavorite: (recipeId: string) => void;
  setFavorites: (recipeIds: string[]) => void;
  resetAll: () => void;
};

export type SavedProfile = { id: string; name: string; input: GeneratorInput };

const initial = {
  profile: DEFAULT_INPUT,
  onboarded: false,
  plans: [] as WeeklyPlan[],
  currentPlanId: null as string | null,
  shopping: {} as Record<string, ShoppingUserState>,
  priceOverrides: {} as PriceOverrides,
  usage: { generations: {}, replacements: {} } as Usage,
  savedProfiles: [] as SavedProfile[],
  favorites: [] as string[],
};

function updateShopping(
  state: AppState,
  planId: string,
  fn: (s: ShoppingUserState) => ShoppingUserState,
): Pick<AppState, "shopping"> {
  const current = state.shopping[planId] ?? EMPTY_SHOPPING_STATE;
  return { shopping: { ...state.shopping, [planId]: fn(current) } };
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initial,

      setProfile: (profile) => set({ profile }),
      completeOnboarding: () => set({ onboarded: true }),

      addPlan: (plan) =>
        set((s) => ({
          plans: [plan, ...s.plans.filter((p) => p.id !== plan.id)].slice(0, MAX_PLANS),
          currentPlanId: plan.id,
        })),

      setCurrentPlan: (id) => set({ currentPlanId: id }),

      updateMeals: (planId, meals) =>
        set((s) => ({
          plans: s.plans.map((p) =>
            p.id === planId
              ? { ...p, meals, summary: computePlanCosts(meals, p.input, s.priceOverrides).summary }
              : p,
          ),
        })),

      setRemoteId: (planId, remoteId) =>
        set((s) => ({ plans: s.plans.map((p) => (p.id === planId ? { ...p, remoteId } : p)) })),

      setActualSpent: (planId, amount) =>
        set((s) => ({ plans: s.plans.map((p) => (p.id === planId ? { ...p, actualSpent: amount } : p)) })),

      deletePlan: (planId) =>
        set((s) => {
          const plans = s.plans.filter((p) => p.id !== planId);
          const shopping = { ...s.shopping };
          delete shopping[planId];
          return {
            plans,
            shopping,
            currentPlanId: s.currentPlanId === planId ? (plans[0]?.id ?? null) : s.currentPlanId,
          };
        }),

      mergeRemotePlans: (remote) =>
        set((s) => {
          const byRemote = new Map(s.plans.filter((p) => p.remoteId).map((p) => [p.remoteId!, p]));
          const remoteById = new Map(remote.filter((r) => r.remoteId).map((r) => [r.remoteId!, r]));
          const additions = remote.filter((r) => r.remoteId && !byRemote.has(r.remoteId));
          // Montant payé saisi sur un autre appareil : repris s'il manque ici.
          const existing = s.plans.map((p) => {
            const r = p.remoteId ? remoteById.get(p.remoteId) : undefined;
            return r && p.actualSpent == null && r.actualSpent != null ? { ...p, actualSpent: r.actualSpent } : p;
          });
          const changed = existing.some((p, i) => p !== s.plans[i]);
          if (additions.length === 0) return changed ? { plans: existing } : {};
          const shopping = { ...s.shopping };
          const plans = [...existing, ...additions.map(({ shopping: remoteShopping, ...plan }) => {
            if (remoteShopping && !shopping[plan.id]) shopping[plan.id] = remoteShopping;
            return plan;
          })]
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .slice(0, MAX_PLANS);
          return { plans, shopping, currentPlanId: s.currentPlanId ?? plans[0]?.id ?? null };
        }),

      toggleChecked: (planId, id) =>
        set((s) => updateShopping(s, planId, (x) => ({ ...x, checked: { ...x.checked, [id]: !x.checked[id] } }))),
      setPacks: (planId, id, packs) =>
        set((s) =>
          updateShopping(s, planId, (x) => ({ ...x, packs: { ...x.packs, [id]: Math.max(0, Math.min(99, Math.round(packs))) } })),
        ),
      removeItem: (planId, id) =>
        set((s) => updateShopping(s, planId, (x) => ({ ...x, removed: { ...x.removed, [id]: true } }))),
      restoreItem: (planId, id) =>
        set((s) =>
          updateShopping(s, planId, (x) => {
            const removed = { ...x.removed };
            delete removed[id];
            return { ...x, removed };
          }),
        ),
      resetShopping: (planId) => set((s) => updateShopping(s, planId, () => EMPTY_SHOPPING_STATE)),
      setShoppingState: (planId, state) => set((s) => updateShopping(s, planId, () => state)),

      setPriceOverride: (id, price) =>
        set((s) => {
          const priceOverrides = { ...s.priceOverrides };
          if (price === null) delete priceOverrides[id];
          else priceOverrides[id] = price;
          // Les totaux des plans sont recalculés avec les nouveaux prix.
          const plans = s.plans.map((p) => ({
            ...p,
            summary: computePlanCosts(p.meals, p.input, priceOverrides).summary,
          }));
          return { priceOverrides, plans };
        }),

      recordGeneration: () =>
        set((s) => {
          const k = isoWeekKey();
          return { usage: { ...s.usage, generations: { ...s.usage.generations, [k]: (s.usage.generations[k] ?? 0) + 1 } } };
        }),
      recordReplacement: () =>
        set((s) => {
          const k = isoWeekKey();
          return { usage: { ...s.usage, replacements: { ...s.usage.replacements, [k]: (s.usage.replacements[k] ?? 0) + 1 } } };
        }),

      saveProfileAs: (name, input) =>
        set((s) => ({
          savedProfiles: [
            ...s.savedProfiles,
            { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: name.slice(0, 40), input },
          ].slice(0, 10),
        })),
      deleteSavedProfile: (id) => set((s) => ({ savedProfiles: s.savedProfiles.filter((p) => p.id !== id) })),

      toggleFavorite: (recipeId) =>
        set((s) => ({
          favorites: s.favorites.includes(recipeId)
            ? s.favorites.filter((id) => id !== recipeId)
            : [recipeId, ...s.favorites].slice(0, 200),
        })),
      setFavorites: (recipeIds) => set({ favorites: [...new Set(recipeIds)].slice(0, 200) }),

      resetAll: () => set({ ...initial }),
    }),
    {
      name: "mealbudget-v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        profile: s.profile,
        onboarded: s.onboarded,
        plans: s.plans,
        currentPlanId: s.currentPlanId,
        shopping: s.shopping,
        priceOverrides: s.priceOverrides,
        usage: s.usage,
        savedProfiles: s.savedProfiles,
        favorites: s.favorites,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AppState>;
        return { ...current, ...p, profile: { ...DEFAULT_INPUT, ...(p.profile ?? {}) } };
      },
    },
  ),
);

/** `true` une fois l'état local rechargé depuis le navigateur (évite les écarts d'hydratation). */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useAppStore.persist.onFinishHydration(onChange),
    () => useAppStore.persist.hasHydrated(),
    () => false,
  );
}

export function useCurrentPlan(): WeeklyPlan | null {
  return useAppStore((s) => s.plans.find((p) => p.id === s.currentPlanId) ?? s.plans[0] ?? null);
}

export function weeklyUsage(usage: Usage) {
  const k = isoWeekKey();
  return { generations: usage.generations[k] ?? 0, replacements: usage.replacements[k] ?? 0 };
}
