/*
 * MealBudget : service worker (application installable + consultation hors ligne).
 *
 * - Pages : réseau d'abord, copie de secours en cache (liste de courses lisible
 *   au supermarché sans réseau ; les données sont dans le stockage du navigateur).
 * - Fichiers /_next/static : immuables, servis depuis le cache.
 * - Jamais mis en cache : API, authentification, listes partagées (données en direct).
 */

const VERSION = "v1";
const PAGES = `mb-pages-${VERSION}`;
const STATIC = `mb-static-${VERSION}`;
const OFFLINE_URL = "/hors-ligne";
const PRECACHE = [OFFLINE_URL, "/tableau-de-bord", "/courses", "/planning", "/icon.svg", "/manifest.webmanifest"];
const MAX_PAGES = 80;
const MAX_STATIC = 300;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => Promise.allSettled(PRECACHE.map((url) => cache.add(new Request(url, { cache: "reload" })))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("mb-") && k !== PAGES && k !== STATIC).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

/** La page demande de garder en cache les fichiers déjà chargés avant l'activation du service worker. */
self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "CACHE_URLS" || !Array.isArray(data.urls)) return;
  const urls = data.urls.filter((u) => typeof u === "string" && isStatic(new URL(u, self.location.origin))).slice(0, 200);
  event.waitUntil(caches.open(STATIC).then((cache) => Promise.allSettled(urls.map((u) => cache.add(u)))));
});

function isStatic(url) {
  return url.origin === self.location.origin && (url.pathname.startsWith("/_next/static/") || /\.(?:svg|png|ico|webp|woff2?)$/.test(url.pathname));
}

function bypass(url) {
  return (
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/auth/") ||
    url.pathname.startsWith("/liste/") ||
    url.pathname === "/sw.js"
  );
}

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

async function networkFirst(request, { navigation }) {
  const cache = await caches.open(PAGES);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic" && !response.redirected) {
      await cache.put(request, response.clone());
      void trim(PAGES, MAX_PAGES);
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreVary: true });
    if (cached) return cached;
    if (navigation) {
      const offline = await cache.match(OFFLINE_URL);
      if (offline) return offline;
    }
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    void trim(STATIC, MAX_STATIC);
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (bypass(url)) return;

  if (isStatic(url)) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, { navigation: true }));
    return;
  }
  // Données de navigation Next.js (RSC) : réseau d'abord, cache si hors ligne.
  if (request.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) {
    event.respondWith(networkFirst(request, { navigation: false }));
  }
});
