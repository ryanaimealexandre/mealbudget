"use client";

import type { User } from "@supabase/supabase-js";
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { PlanTier } from "../billing/plans";
import { isSupabaseConfigured } from "../supabase/config";
import { getBrowserSupabase } from "../supabase/client";
import { pullRemoteData } from "../sync/cloud";

export type Account = {
  /** Supabase est-il configuré (comptes disponibles) ? */
  configured: boolean;
  loading: boolean;
  user: { id: string; email: string | null } | null;
  tier: PlanTier;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AccountContext = createContext<Account | null>(null);

async function fetchTier(): Promise<PlanTier> {
  try {
    const res = await fetch("/api/me", { cache: "no-store" });
    if (!res.ok) return "free";
    const data = (await res.json()) as { tier?: PlanTier };
    return data.tier === "premium" ? "premium" : "free";
  } catch {
    return "free";
  }
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState(configured);
  const [user, setUser] = useState<User | null>(null);
  const [tier, setTier] = useState<PlanTier>("free");

  const load = useCallback(async (u: User | null) => {
    setUser(u);
    if (u) {
      setTier(await fetchTier());
      void pullRemoteData();
    } else {
      setTier("free");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active) void load(data.user ?? null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) void load(session?.user ?? null);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [load]);

  const refresh = useCallback(async () => {
    if (user) setTier(await fetchTier());
  }, [user]);

  const signOut = useCallback(async () => {
    const supabase = getBrowserSupabase();
    await supabase?.auth.signOut();
    setUser(null);
    setTier("free");
  }, []);

  const value = useMemo<Account>(
    () => ({
      configured,
      loading,
      user: user ? { id: user.id, email: user.email ?? null } : null,
      tier,
      refresh,
      signOut,
    }),
    [configured, loading, user, tier, refresh, signOut],
  );

  return <AccountContext value={value}>{children}</AccountContext>;
}

export function useAccount(): Account {
  const ctx = use(AccountContext);
  if (!ctx) throw new Error("useAccount doit être utilisé dans <AccountProvider>");
  return ctx;
}
