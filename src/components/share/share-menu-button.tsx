"use client";

import { Download, ImageIcon, Loader2, Share2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { WeeklyPlan } from "@/lib/domain/types";
import { useLocale, useT } from "@/lib/i18n/use-locale";
import { shareImageParams } from "@/lib/share-image";
import { SITE } from "@/lib/site";

/** « Partager mon menu » : image prête à poster (story, réseaux, messagerie). */
export function ShareMenuButton({ plan }: { plan: WeeklyPlan }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <ImageIcon />
        {t("Partager en image")}
      </Button>
      {open && <ShareDialog plan={plan} onClose={() => setOpen(false)} />}
    </>
  );
}

function ShareDialog({ plan, onClose }: { plan: WeeklyPlan; onClose: () => void }) {
  const t = useT();
  const locale = useLocale();
  const src = useMemo(() => `/api/menu-image?${shareImageParams(plan, locale).toString()}`, [plan, locale]);
  const [file, setFile] = useState<File | null>(null);
  const [failed, setFailed] = useState(false);

  // Image chargée d'avance : le partage doit partir directement du clic (exigence des navigateurs mobiles).
  useEffect(() => {
    let cancelled = false;
    fetch(src)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((blob) => {
        if (!cancelled) setFile(new File([blob], "menu-mealbudget.png", { type: "image/png" }));
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [src]);

  const canShareFile = typeof navigator !== "undefined" && file !== null && Boolean(navigator.canShare?.({ files: [file] }));

  const share = async () => {
    if (!file) return;
    try {
      await navigator.share({ files: [file], text: t("Mon menu de la semaine avec MealBudget : {url}", { url: SITE.url }) });
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast.error(t("Le partage a échoué. Télécharge l'image à la place."));
    }
  };

  const download = () => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("Partager mon menu")}</DialogTitle>
          <DialogDescription>
            {t("Une image avec tes plats et le prix du panier, sans aucune info personnelle. Parfait pour une story.")}
          </DialogDescription>
        </DialogHeader>
        <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-xl bg-muted ring-[1.5px] ring-ink">
          {failed ? (
            <p className="p-6 text-center text-sm text-muted-foreground">{t("Impossible de créer l'image pour l'instant. Réessaie dans un instant.")}</p>
          ) : file ? (
            // eslint-disable-next-line @next/next/no-img-element -- aperçu d'une image générée à la volée
            <img src={src} alt={t("Aperçu de l'image de ton menu")} className="size-full object-contain" />
          ) : (
            <Loader2 className="size-6 animate-spin text-muted-foreground" aria-label={t("Création de l'image…")} />
          )}
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          <Button variant="outline" onClick={download} disabled={!file}>
            <Download />
            {t("Télécharger")}
          </Button>
          {canShareFile && (
            <Button onClick={() => void share()}>
              <Share2 />
              {t("Partager")}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
