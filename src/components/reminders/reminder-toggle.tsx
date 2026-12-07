"use client";

import { BellRing } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { useAccount } from "@/lib/account/account-provider";
import { useLocale, useT } from "@/lib/i18n/use-locale";

type State = { enabled: boolean; available: boolean } | null;

function useReminder() {
  const { user } = useAccount();
  const locale = useLocale();
  const [state, setState] = useState<State>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetch("/api/reminders", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: State) => {
        if (!cancelled && d) setState({ enabled: d.enabled, available: d.available });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [user]);

  const update = async (enabled: boolean) => {
    setSaving(true);
    const previous = state;
    setState((s) => (s ? { ...s, enabled } : s));
    try {
      const res = await fetch("/api/reminders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled, locale }),
      });
      if (!res.ok) throw new Error();
      return true;
    } catch {
      setState(previous);
      return false;
    } finally {
      setSaving(false);
    }
  };
  return { user, state, saving, update };
}

/** Carte du profil : activer / couper le rappel du dimanche. */
export function ReminderSettings() {
  const t = useT();
  const { user, state, saving, update } = useReminder();
  if (!user || !state) return null;
  return (
    <section className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <BellRing className="size-4 text-brand-500" aria-hidden="true" />
            {t("Rappel du dimanche")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("Un e-mail le dimanche après-midi pour préparer ton menu de la semaine. Désinscription en un clic.")}
          </p>
        </div>
        <Switch
          checked={state.enabled}
          disabled={saving}
          aria-label={t("Rappel du dimanche")}
          onCheckedChange={async (v) => {
            const ok = await update(v);
            if (!ok) toast.error(t("Impossible d'enregistrer le rappel."));
            else toast.success(v ? t("Rappel activé : rendez-vous dimanche !") : t("Rappel désactivé."));
          }}
        />
      </div>
    </section>
  );
}

/** Proposition discrète sur le tableau de bord, affichée tant que le rappel n'est pas activé. */
export function ReminderPrompt() {
  const t = useT();
  const { user, state, saving, update } = useReminder();
  const [hidden, setHidden] = useState(false);
  if (!user || !state || state.enabled || hidden) return null;
  return (
    <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-brand-50 p-4 ring-1 ring-brand-100 sm:flex-row sm:items-center">
      <BellRing className="size-5 shrink-0 text-brand-500" aria-hidden="true" />
      <p className="flex-1 text-sm">{t("Tu veux un petit rappel par e-mail le dimanche pour préparer ta semaine ?")}</p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={saving}
          onClick={async () => {
            const ok = await update(true);
            if (ok) toast.success(t("Rappel activé : rendez-vous dimanche !"));
            else toast.error(t("Impossible d'enregistrer le rappel."));
          }}
          className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {t("Oui, me le rappeler")}
        </button>
        <button type="button" onClick={() => setHidden(true)} className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground">
          {t("Non merci")}
        </button>
      </div>
    </div>
  );
}
