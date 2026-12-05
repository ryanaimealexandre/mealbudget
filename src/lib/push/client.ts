"use client";

import type { PushTopic } from "./shared";

const TOPICS_KEY = "mb-push-topics";
export const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

export function pushSupported(): boolean {
  return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

/** Sur iPhone, les notifications ne marchent que dans l'application installée (écran d'accueil). */
export function needsInstallForPush(): boolean {
  if (typeof window === "undefined") return false;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return ios && !standalone;
}

function keyBytes(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function registration(): Promise<ServiceWorkerRegistration | null> {
  const existing = await navigator.serviceWorker.getRegistration("/");
  if (existing) return existing;
  // Le service worker n'est installé qu'en production (en local, il mettrait en cache les fichiers de développement).
  if (process.env.NODE_ENV !== "production") return null;
  try {
    return await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  } catch {
    return null;
  }
}

export function savedTopics(): PushTopic[] {
  try {
    const v = JSON.parse(localStorage.getItem(TOPICS_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is PushTopic => x === "menu" || x === "ticket") : [];
  } catch {
    return [];
  }
}

export async function currentSubscription(): Promise<PushSubscription | null> {
  if (!pushSupported()) return null;
  const reg = await navigator.serviceWorker.getRegistration("/");
  return (await reg?.pushManager.getSubscription()) ?? null;
}

export type PushResult = "ok" | "denied" | "unsupported" | "error";

/** Inscrit cet appareil aux sujets choisis (demande l'autorisation du navigateur si besoin). */
export async function subscribePush(topics: PushTopic[], locale: "fr" | "en"): Promise<PushResult> {
  if (!pushSupported() || !VAPID_PUBLIC_KEY) return "unsupported";
  const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (permission !== "granted") return "denied";
  const reg = await registration();
  if (!reg) return "error";
  await navigator.serviceWorker.ready;
  try {
    const sub =
      (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_PUBLIC_KEY) }));
    const json = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
    const res = await fetch("/api/push", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subscription: { endpoint: json.endpoint, keys: json.keys }, topics, locale }),
    });
    if (!res.ok) return "error";
    localStorage.setItem(TOPICS_KEY, JSON.stringify(topics));
    return "ok";
  } catch {
    return "error";
  }
}

/** Désinscrit cet appareil (côté serveur et navigateur). */
export async function unsubscribePush(): Promise<void> {
  const sub = await currentSubscription();
  localStorage.removeItem(TOPICS_KEY);
  if (!sub) return;
  await fetch("/api/push", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ endpoint: sub.endpoint }),
  }).catch(() => undefined);
  await sub.unsubscribe().catch(() => false);
}
