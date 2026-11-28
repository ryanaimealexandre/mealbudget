"use client";

import { Languages } from "lucide-react";
import { useEffect } from "react";
import { useEnglishTranslation } from "@/components/i18n/fixed-label";
import { loadTranslatorIfActive, setTranslation } from "@/lib/i18n/page-translate";
import { cn } from "@/lib/utils";

/** Charge Google Traduction au démarrage si le visiteur l'a demandé (cookie). */
export function TranslationLoader() {
  useEffect(() => {
    loadTranslatorIfActive();
  }, []);
  return null;
}

/**
 * Bouton « English » / « Français ». Le texte n'est jamais traduit (translate="no")
 * pour que le visiteur retrouve toujours le bouton dans sa langue.
 */
export function TranslateButton({ className }: { className?: string }) {
  // Le cookie ne change qu'avec un rechargement de page : pas besoin de s'abonner.
  const english = useEnglishTranslation();

  return (
    <button
      type="button"
      translate="no"
      onClick={() => setTranslation(english ? null : "en")}
      className={cn(
        "notranslate inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        className,
      )}
      aria-label={english ? "Afficher le site en français" : "Translate this site into English"}
      title={english ? "Revenir au français" : "Automatic translation (Google Translate)"}
    >
      <Languages className="size-4" aria-hidden="true" />
      {english ? "Français" : "English"}
    </button>
  );
}
