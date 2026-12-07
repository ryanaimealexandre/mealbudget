"use client";

import type { GeneratorInput, PriceOverrides, Recipe, WeeklyPlan } from "../domain/types";
import type { ExpenseSharing } from "../expenses";
import type { ShoppingUserState } from "../engine/shopping";
import { useAppStore } from "../store/app-store";
import { isSupabaseConfigured } from "../supabase/config";
import { diffShopping, type ShoppingChange } from "./shopping-merge";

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
  await pullCustomRecipes();
  await pullExpenseSharing();
}

/**
 * Recettes perso : union par identifiant (la version locale l'emporte), puis renvoi
 * au serveur si l'appareil en avait que le compte ne connaissait pas.
 */
async function pullCustomRecipes(): Promise<void> {
  const res = await call("/api/custom-recipes");
  if (!res) return;
  const { recipes: remote } = (await res.json()) as { recipes: Recipe[] };
  const store = useAppStore.getState();
  const localIds = new Set(store.customRecipes.map((r) => r.id));
  const merged = [...store.customRecipes, ...remote.filter((r) => !localIds.has(r.id))];
  store.setCustomRecipes(merged);
  const remoteIds = new Set(remote.map((r) => r.id));
  if (store.customRecipes.some((r) => !remoteIds.has(r.id))) await pushCustomRecipes();
}

async function pushCustomRecipes(): Promise<void> {
  await call("/api/custom-recipes", {
    method: "PUT",
    body: JSON.stringify({ recipes: useAppStore.getState().customRecipes }),
  });
}

/** Partage des frais : le compte fait foi s'il contient déjà quelque chose, sinon on y envoie l'état local. */
async function pullExpenseSharing(): Promise<void> {
  const res = await call("/api/expense-sharing");
  if (!res) return;
  const { state } = (await res.json()) as { state: ExpenseSharing };
  const store = useAppStore.getState();
  if (state.members.length > 0) store.setExpenseSharing(state);
  else if (store.expenseSharing.members.length > 0) await pushExpenseSharing();
}

async function pushExpenseSharing(): Promise<void> {
  await call("/api/expense-sharing", { method: "PUT", body: JSON.stringify(useAppStore.getState().expenseSharing) });
}

const timers = new Map<string, ReturnType<typeof setTimeout>>();
function debounce(key: string, fn: () => void, ms = 800) {
  if (!isSupabaseConfigured()) return;
  clearTimeout(timers.get(key));
  timers.set(key, setTimeout(fn, ms));
}

/** Envoie les recettes perso après une modification (regroupé). */
export function pushCustomRecipesDebounced(): void {
  debounce("custom-recipes", () => void pushCustomRecipes());
}

/** Envoie le partage des frais après une modification (regroupé). */
export function pushExpenseSharingDebounced(): void {
  debounce("expense-sharing", () => void pushExpenseSharing());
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

/** Enregistre le montant réellement payé pour un menu. */
export async function pushActualSpent(remoteId: string | undefined, actualSpent: number | null): Promise<void> {
  if (!remoteId) return;
  await call(`/api/plans/${remoteId}`, { method: "PATCH", body: JSON.stringify({ actualSpent }) });
}

export async function deleteRemotePlan(remoteId: string): Promise<void> {
  await call(`/api/plans/${remoteId}`, { method: "DELETE" });
}

const shoppingTimers = new Map<string, ReturnType<typeof setTimeout>>();
const pendingPatches = new Map<string, Record<string, ShoppingChange>>();

/** Produits modifiés localement et pas encore envoyés (à ne pas écraser lors d'un rafraîchissement). */
export function pendingShoppingIds(remoteId: string | undefined): Set<string> {
  return new Set(remoteId ? Object.keys(pendingPatches.get(remoteId) ?? {}) : []);
}

/**
 * Envoie uniquement les changements de la liste de courses (regroupés : 800 ms après
 * la dernière modification). Les coches faites en même temps par un proche sur le
 * lien partagé ne sont donc pas écrasées.
 */
export function pushShoppingChange(remoteId: string | undefined, prev: ShoppingUserState, next: ShoppingUserState): void {
  if (!remoteId || !isSupabaseConfigured()) return;
  const diff = diffShopping(prev, next);
  if (Object.keys(diff).length === 0) return;
  const pending = pendingPatches.get(remoteId) ?? {};
  for (const [id, change] of Object.entries(diff)) pending[id] = { ...pending[id], ...change };
  pendingPatches.set(remoteId, pending);
  clearTimeout(shoppingTimers.get(remoteId));
  shoppingTimers.set(
    remoteId,
    setTimeout(() => {
      const body = pendingPatches.get(remoteId);
      pendingPatches.delete(remoteId);
      if (body) void call(`/api/plans/${remoteId}/shopping`, { method: "PATCH", body: JSON.stringify(body) });
    }, 800),
  );
}
