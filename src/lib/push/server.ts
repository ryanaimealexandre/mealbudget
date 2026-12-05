import "server-only";
import webpush from "web-push";
import { SITE } from "../site";
import type { PushMessage } from "./messages";

/** Les clés VAPID sont fournies par variables d'environnement (jamais dans le code). */
export function isPushConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

let configured = false;
function configure() {
  if (configured) return;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || SITE.url,
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  );
  configured = true;
}

export type PushTarget = { endpoint: string; p256dh: string; auth: string };

/** Envoie une notification. « gone » : l'abonnement n'existe plus (à supprimer). */
export async function sendPush(target: PushTarget, message: PushMessage): Promise<"ok" | "gone" | "error"> {
  configure();
  try {
    await webpush.sendNotification(
      { endpoint: target.endpoint, keys: { p256dh: target.p256dh, auth: target.auth } },
      JSON.stringify(message),
      { TTL: 12 * 3600, urgency: "normal", timeout: 10_000 },
    );
    return "ok";
  } catch (e) {
    const status = (e as { statusCode?: number }).statusCode;
    return status === 404 || status === 410 ? "gone" : "error";
  }
}
