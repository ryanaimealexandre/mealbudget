"use client";

import { useCallback } from "react";
import { useAccount } from "../account/account-provider";
import type { GeneratorInput } from "../domain/types";
import { useAppStore } from "../store/app-store";
import { pushPreferences } from "../sync/cloud";

/** Modifie le profil (local) et le synchronise avec le compte si l'utilisateur est connecté. */
export function useUpdateProfile() {
  const { user } = useAccount();
  return useCallback(
    (fn: (profile: GeneratorInput) => GeneratorInput) => {
      const store = useAppStore.getState();
      const next = fn(store.profile);
      store.setProfile(next);
      if (user) void pushPreferences(next, useAppStore.getState().priceOverrides);
      return next;
    },
    [user],
  );
}
