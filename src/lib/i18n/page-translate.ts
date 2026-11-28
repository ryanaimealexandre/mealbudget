/**
 * Traduction automatique de la page par Google Traduction, à la demande.
 *
 * Solution provisoire en attendant une vraie version anglaise : rien n'est chargé
 * tant que le visiteur ne clique pas sur « English ». Le choix est mémorisé dans le
 * cookie `googtrans` (lu par le widget Google), puis la page est rechargée.
 */

export const SOURCE_LANG = "fr";
export type TargetLang = "en";

const COOKIE = "googtrans";

/** Langue cible active, ou null si le site est affiché en français. */
export function activeTranslation(): TargetLang | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)googtrans=\/fr\/([a-z-]+)/i);
  return match && match[1] === "en" ? "en" : null;
}

function writeCookie(value: string, maxAge: number) {
  const base = `${COOKIE}=${value}; path=/; max-age=${maxAge}; SameSite=Lax`;
  document.cookie = base;
  // Le widget Google peut aussi écrire le cookie sur le domaine parent : on le gère pour pouvoir l'effacer.
  const host = location.hostname;
  if (host.includes(".") && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    document.cookie = `${base}; domain=.${host.replace(/^www\./, "")}`;
  }
}

export function setTranslation(lang: TargetLang | null) {
  if (lang) writeCookie(`/${SOURCE_LANG}/${lang}`, 60 * 60 * 24 * 180);
  else writeCookie("", 0);
  location.reload();
}

/**
 * React et Google Traduction se marchent dessus : Google remplace des nœuds texte,
 * puis React tente de les retirer et plante (« removeChild … not a child »).
 * Ce correctif connu rend ces deux opérations tolérantes. Installé uniquement quand
 * la traduction est active.
 */
function patchDomForTranslation() {
  const w = window as unknown as { __mbDomPatched?: boolean };
  if (w.__mbDomPatched || typeof Node === "undefined") return;
  w.__mbDomPatched = true;

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, newNode: T, referenceNode: Node | null): T {
    if (referenceNode && referenceNode.parentNode !== this) return newNode;
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
}

declare global {
  interface Window {
    google?: { translate?: { TranslateElement: new (options: object, elementId: string) => unknown } };
    mbInitGoogleTranslate?: () => void;
  }
}

/** Charge le widget Google si une traduction est active (appelé au montage de l'app). */
export function loadTranslatorIfActive() {
  const lang = activeTranslation();
  if (!lang || document.getElementById("mb-gt-script")) return;
  // Les pages /en sont déjà rédigées en anglais : Google Traduction les abîmerait.
  if (location.pathname === "/en" || location.pathname.startsWith("/en/")) return;
  patchDomForTranslation();

  let host = document.getElementById("mb-gt-element");
  if (!host) {
    host = document.createElement("div");
    host.id = "mb-gt-element";
    host.style.display = "none";
    document.body.appendChild(host);
  }
  window.mbInitGoogleTranslate = () => {
    if (!window.google?.translate) return;
    new window.google.translate.TranslateElement(
      { pageLanguage: SOURCE_LANG, includedLanguages: lang, autoDisplay: false },
      "mb-gt-element",
    );
  };
  const script = document.createElement("script");
  script.id = "mb-gt-script";
  script.src = "https://translate.google.com/translate_a/element.js?cb=mbInitGoogleTranslate";
  script.async = true;
  document.body.appendChild(script);
}
