"use client";

import type { GeneratorInput, PriceOverrides, WeeklyPlan } from "../domain/types";
import type { ShoppingUserState } from "../engine/shopping";
import { useAppStore } from "../store/app-store";
import { isSupabaseConfigured } from "../supabase/config";

/**
 * Synchronisation avec le serveur (Supabase) pour les utilisateurs connectés.
 * Toutes les fonctions sont silencieuses en cas d'échec : l'état local reste
 * la référence et l'application continue de fonctionner hors ligne.
 */

async function call(url: string, init?: RequestInit): Promise<Response | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
    return res.ok ? res : null;
  } catch {
    return null;
  }
}

/** Récupère l'historique et les préférences du compte, puis les fusionne avec l'état local. */
export async function pullRemoteData(): Promise<void> {
  const store = useAppStore.getState();
  const plansRes = await call("/api/plans");
  if (plansRes) {
    const { plans } = (await plansRes.json()) as { plans: (WeeklyPlan & { shopping?: ShoppingUserState })[] };
    store.mergeRemotePlans(plans);
  }
  const prefRes = await call("/api/preferences");
  if (prefRes) {
    const { preferences, priceOverrides } = (await prefRes.json()) as {
      preferences: GeneratorInput | null;
      priceOverrides: PriceOverrides | null;
    };
    if (preferences) {
      store.setProfile(preferences);
      store.completeOnboarding();
      if (priceOverrides) {
        for (const [id, price] of Object.entries(priceOverrides)) store.setPriceOverride(id, price);
      }
    } else if (store.onboarded) {
      await pushPreferences(store.profile, store.priceOverrides);
    }
  }
  await pullFavorites();
}

/**
 * Favoris : union des favoris locaux et de ceux du compte (rien n'est perdu en
 * se connectant sur un nouvel appareil), puis renvoi au serveur si besoin.
 */
async function pullFavorites(): Promise<void> {
  const res = await call("/api/favorites");
  if (!res) return;
  const { favorites: remote } = (await res.json()) as { favorites: string[] };
  const store = useAppStore.getState();
  const merged = [...new Set([...store.favorites, ...remote])];
  store.setFavorites(merged);
  if (merged.length !== remote.length) await pushFavorites(merged);
}

export async function pushFavorites(favorites: string[]): Promise<void> {
  await call("/api/favorites", { method: "PUT", body: JSON.stringify({ favorites }) });
}

let favoritesTimer: ReturnType<typeof setTimeout> | undefined;

/** Envoie les favoris 800 ms après le dernier clic (plusieurs clics rapides = un seul envoi). */
export function pushFavoritesDebounced(): void {
  if (!isSupabaseConfigured()) return;
  clearTimeout(favoritesTimer);
  favoritesTimer = setTimeout(() => void pushFavorites(useAppStore.getState().favorites), 800);
}

export async function pushPreferences(profile: GeneratorInput, priceOverrides: PriceOverrides): Promise<void> {
  await call("/api/preferences", { method: "PUT", body: JSON.stringify({ preferences: profile, priceOverrides }) });
}

export async function pushPlanMeals(plan: WeeklyPlan): Promise<void> {
  if (!plan.remoteId) return;
  await call(`/api/plans/${plan.remoteId}`, {
    method: "PUT",
    body: JSON.stringify({ meals: plan.meals, summary: plan.summary }),
  });
}

export async function deleteRemotePlan(remoteId: string): Promise<void> {
  await call(`/api/plans/${remoteId}`, { method: "DELETE" });
}

const shoppingTimers = new Map<string, ReturnType<typeof setTimeout>>();

/** Envoie l'état de la liste de courses (regroupé : 1,5 s après la dernière modification). */
export function pushShoppingDebounced(remoteId: string | undefined, state: ShoppingUserState): void {
  if (!remoteId || !isSupabaseConfigured()) return;
  clearTimeout(shoppingTimers.get(remoteId));
  shoppingTimers.set(
    remoteId,
    setTimeout(() => {
      void call(`/api/plans/${remoteId}/shopping`, { method: "PUT", body: JSON.stringify(state) });
    }, 1500),
  );
}
