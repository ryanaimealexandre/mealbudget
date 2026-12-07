"use client";

import { WifiOff } from "lucide-react";
import Link from "next/link";
import { useT } from "@/lib/i18n/use-locale";

/** Page affichée par le service worker quand une page jamais visitée est demandée sans réseau. */
export function OfflineView() {
  const t = useT();
  return (
    <div className="rounded-2xl bg-card p-8 text-center ring-[1.5px] ring-ink">
      <WifiOff className="mx-auto mb-4 size-10 text-muted-foreground" aria-hidden="true" />
      <h1 className="mb-2 text-xl font-semibold">{t("Pas de connexion")}</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        {t("Cette page n'est pas disponible hors ligne. Ta liste de courses et ton planning, eux, restent consultables.")}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/courses" className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          {t("Ma liste de courses")}
        </Link>
        <Link href="/planning" className="rounded-xl px-4 py-2 text-sm font-medium ring-[1.5px] ring-ink">
          {t("Mon planning")}
        </Link>
      </div>
    </div>
  );
}
