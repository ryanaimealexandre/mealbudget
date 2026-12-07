"use client";

import { Download, Share, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/use-locale";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as InstallEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    notify();
  });
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Enregistre le service worker (production uniquement) et lui confie les fichiers déjà chargés. */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then(() => navigator.serviceWorker.ready)
        .then((reg) => {
          const urls = performance
            .getEntriesByType("resource")
            .map((e) => e.name)
            .filter((u) => u.startsWith(`${location.origin}/_next/static/`));
          reg.active?.postMessage({ type: "CACHE_URLS", urls });
        })
        .catch(() => undefined);
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}

const DISMISS_KEY = "mb-install-dismissed";

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function isIos() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
}

/** Proposition d'installer l'application (Android / ordinateur : bouton ; iPhone : explication). */
export function InstallPrompt() {
  const t = useT();
  const installable = useSyncExternalStore(subscribe, () => deferred !== null, () => false);
  const [state, setState] = useState<{ ios: boolean; hidden: boolean } | null>(null);

  useEffect(() => {
    const hidden = isStandalone() || localStorage.getItem(DISMISS_KEY) === "1";
    const id = setTimeout(() => setState({ ios: isIos(), hidden }), 0);
    return () => clearTimeout(id);
  }, []);

  if (!state || state.hidden || (!installable && !state.ios)) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setState({ ...state, hidden: true });
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice.catch(() => null);
    deferred = null;
    notify();
    if (choice?.outcome === "accepted") setState({ ...state, hidden: true });
  };

  return (
    <div className="mt-6 flex items-start gap-3 rounded-2xl bg-card p-4 ring-[1.5px] ring-ink">
      <Download className="mt-0.5 size-5 shrink-0 text-brand-500" aria-hidden="true" />
      <div className="flex-1 text-sm">
        <p className="font-medium">{t("Installe MealBudget sur ton téléphone")}</p>
        {installable ? (
          <p className="text-muted-foreground">{t("Accès en un clic depuis l'écran d'accueil, et ta liste de courses reste lisible sans réseau au magasin.")}</p>
        ) : (
          <p className="text-muted-foreground">
            {t("Sur iPhone : appuie sur")} <Share className="inline size-3.5 align-[-2px]" aria-label={t("Partager")} />{" "}
            {t("puis « Sur l'écran d'accueil ». Ta liste de courses restera lisible sans réseau.")}
          </p>
        )}
        {installable && (
          <Button size="sm" className="mt-2" onClick={() => void install()}>
            {t("Installer l'application")}
          </Button>
        )}
      </div>
      <button type="button" onClick={dismiss} className="rounded-md p-1 text-muted-foreground hover:bg-muted" aria-label={t("Fermer")}>
        <X className="size-4" />
      </button>
    </div>
  );
}
