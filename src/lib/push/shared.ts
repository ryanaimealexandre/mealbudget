/** Sujets de notification proposés (l'utilisateur coche ceux qu'il veut). */
export const PUSH_TOPICS = ["menu", "ticket"] as const;
export type PushTopic = (typeof PUSH_TOPICS)[number];

/** Services de notification des navigateurs acceptés (on n'envoie rien ailleurs). */
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/, /^web\.push\.apple\.com$/, /\.push\.apple\.com$/];

export function isAllowedPushEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    return url.protocol === "https:" && PUSH_HOSTS.some((h) => h.test(url.hostname));
  } catch {
    return false;
  }
}
