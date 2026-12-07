"use client";

import { BellOff, BellRing, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLocale, useT } from "@/lib/i18n/use-locale";
import {
  currentSubscription,
  needsInstallForPush,
  pushSupported,
  savedTopics,
  subscribePush,
  unsubscribePush,
  VAPID_PUBLIC_KEY,
} from "@/lib/push/client";
import type { PushTopic } from "@/lib/push/shared";

const OPTIONS: { id: PushTopic; label: string; hint: string }[] = [
  { id: "menu", label: "Mon menu de la semaine", hint: "Le samedi matin : prépare ton menu et ta liste de courses." },
  { id: "ticket", label: "Noter mon ticket", hint: "Le dimanche soir : note ce que tu as payé pour suivre tes économies." },
];

type Status = { supported: boolean; installFirst: boolean; subscribed: boolean };

/**
 * Notifications push, sur inscription uniquement : rien n'est envoyé tant que
 * l'utilisateur n'a pas coché un rappel et accepté l'autorisation du navigateur.
 */
export function PushSettings() {
  const t = useT();
  const locale = useLocale();
  const [status, setStatus] = useState<Status | null>(null);
  const [topics, setTopics] = useState<PushTopic[]>(["menu", "ticket"]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const supported = pushSupported() && Boolean(VAPID_PUBLIC_KEY);
      const sub = supported ? await currentSubscription() : null;
      const saved = savedTopics();
      if (cancelled) return;
      if (sub && saved.length) setTopics(saved);
      setStatus({ supported, installFirst: needsInstallForPush(), subscribed: Boolean(sub && saved.length) });
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Clés non configurées sur le serveur : la fonction n'est pas proposée.
  if (!VAPID_PUBLIC_KEY || !status) return null;

  const toggle = (id: PushTopic) => setTopics((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const enable = async () => {
    if (topics.length === 0) return;
    setBusy(true);
    const res = await subscribePush(topics, locale);
    setBusy(false);
    if (res === "ok") {
      setStatus({ ...status, subscribed: true });
      toast.success(t("Notifications activées sur cet appareil."));
    } else if (res === "denied") {
      toast.error(t("Les notifications sont bloquées pour MealBudget : autorise-les dans les réglages de ton navigateur."));
    } else {
      toast.error(t("Impossible d'activer les notifications sur cet appareil."));
    }
  };

  const disable = async () => {
    setBusy(true);
    await unsubscribePush();
    setBusy(false);
    setStatus({ ...status, subscribed: false });
    toast.success(t("Notifications désactivées sur cet appareil."));
  };

  return (
    <section className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink sm:p-6" aria-labelledby="push-title">
      <h2 id="push-title" className="flex items-center gap-2 text-lg font-semibold">
        <BellRing className="size-5 text-brand-500" aria-hidden="true" />
        {t("Notifications")}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {t("Facultatif : deux petits rappels par semaine au maximum, sur cet appareil. Tu peux les couper à tout moment.")}
      </p>

      {!status.supported ? (
        <p className="mt-4 rounded-xl bg-muted/60 p-3 text-sm text-muted-foreground">
          {status.installFirst
            ? t("Sur iPhone, installe d'abord MealBudget sur ton écran d'accueil (bouton Partager, puis « Sur l'écran d'accueil »), puis ouvre l'application pour activer les notifications.")
            : t("Ce navigateur ne permet pas les notifications.")}
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {OPTIONS.map((o) => (
            <label key={o.id} className="flex cursor-pointer items-start gap-3 rounded-xl bg-muted/50 p-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-4 accent-[var(--brand-500)]"
                checked={topics.includes(o.id)}
                onChange={() => toggle(o.id)}
                disabled={busy}
              />
              <span>
                <span className="block font-medium">{t(o.label)}</span>
                <span className="text-muted-foreground">{t(o.hint)}</span>
              </span>
            </label>
          ))}
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void enable()} disabled={busy || topics.length === 0}>
              {busy ? <Loader2 className="animate-spin" /> : <BellRing />}
              {status.subscribed ? t("Mettre à jour") : t("Activer les notifications")}
            </Button>
            {status.subscribed && (
              <Button variant="outline" onClick={() => void disable()} disabled={busy}>
                <BellOff />
                {t("Tout désactiver")}
              </Button>
            )}
          </div>
          {status.subscribed && <p className="text-xs font-medium text-success">{t("Activées sur cet appareil.")}</p>}
        </div>
      )}
    </section>
  );
}
