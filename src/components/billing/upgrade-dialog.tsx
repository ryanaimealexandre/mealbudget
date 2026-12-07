"use client";

import { Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePricingHref } from "@/components/layout/app-shell";
import { useT } from "@/lib/i18n/use-locale";

const COPY = {
  generation: {
    title: "Ton menu de la semaine est déjà généré",
    body: "L'offre gratuite comprend 1 génération par semaine. Tu peux remplacer des repas dans ton planning, ou passer Premium pour des générations illimitées.",
  },
  replacement: {
    title: "Remplacements gratuits épuisés",
    body: "L'offre gratuite comprend 3 remplacements de repas par semaine pour essayer. Passe Premium pour des remplacements illimités.",
  },
  customRecipes: {
    title: "Tu as atteint 3 recettes perso",
    body: "L'offre gratuite permet 3 recettes perso. Passe Premium pour en créer jusqu'à 30, toutes utilisables dans tes menus.",
  },
} as const;

export function UpgradeDialog({
  open,
  onOpenChange,
  reason,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason: keyof typeof COPY;
}) {
  const copy = COPY[reason];
  const t = useT();
  const pricingHref = usePricingHref();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <div className="mb-2 flex size-11 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <Sparkles className="size-5" />
          </div>
          <DialogTitle>{t(copy.title)}</DialogTitle>
          <DialogDescription>{t(copy.body)}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("Plus tard")}
          </Button>
          <Button asChild>
            <Link href={pricingHref}>{t("Voir Premium · 3,99 €/mois")}</Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
