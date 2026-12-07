"use client";

import { Copy, Gift, Share2, UserPlus, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccount } from "@/lib/account/account-provider";
import { useLocale, useT } from "@/lib/i18n/use-locale";

type Data = {
  code: string | null;
  stats: { signedUp: number; subscribed: number; monthsEarned: number; monthsWaiting: number };
  yearlyCap: number;
};

export function ReferralView() {
  const t = useT();
  const locale = useLocale();
  const { user, loading } = useAccount();
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetch("/api/referral", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: Data) => !cancelled && setData(d))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [user]);

  const link = data?.code ? `${window.location.origin}/inscription?ref=${data.code}` : "";
  const message = t("Je planifie mes repas avec MealBudget : menu de la semaine et liste de courses dans mon budget. Avec mon lien, ton 1er mois Premium est offert :");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success(t("Lien copié"));
    } catch {
      toast.error(t("Impossible de copier le lien sur cet appareil."));
    }
  };
  const share = async () => {
    try {
      await navigator.share({ title: "MealBudget", text: message, url: link });
    } catch {
      // partage annulé
    }
  };

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader title="Parrainage" description="Offre 1 mois de Premium à un ami et gagne 1 mois." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Gift className="size-5 text-brand-500" aria-hidden="true" />
              {t("Ton lien de parrainage")}
            </h2>
            {loading || (user && !data && !failed) ? (
              <Skeleton className="mt-4 h-10 rounded-xl" />
            ) : !user ? (
              <p className="mt-3 text-sm">
                {t("Crée un compte gratuit pour obtenir ton lien de parrainage.")}{" "}
                <Link href="/inscription" className="font-medium text-brand-500 underline-offset-2 hover:underline">
                  {t("Créer un compte")}
                </Link>
              </p>
            ) : failed || !data?.code ? (
              <p className="mt-3 text-sm text-muted-foreground">{t("Ton lien n'est pas disponible pour le moment. Réessaie plus tard.")}</p>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex gap-2">
                  <label htmlFor="ref-link" className="sr-only">
                    {t("Ton lien de parrainage")}
                  </label>
                  <Input id="ref-link" readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="text-sm" />
                  <Button variant="secondary" onClick={copy} aria-label={t("Copier le lien")}>
                    <Copy />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {typeof navigator !== "undefined" && "share" in navigator && (
                    <Button onClick={share}>
                      <Share2 />
                      {t("Envoyer à un ami")}
                    </Button>
                  )}
                  <Button variant="outline" asChild>
                    <a href={`https://wa.me/?text=${encodeURIComponent(`${message} ${link}`)}`} target="_blank" rel="noopener noreferrer">
                      WhatsApp
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a href={`mailto:?subject=${encodeURIComponent(locale === "en" ? "1 month of MealBudget Premium for you" : "1 mois de MealBudget Premium pour toi")}&body=${encodeURIComponent(`${message}\n${link}`)}`}>
                      {t("E-mail")}
                    </a>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">{t("Ton code : {code}", { code: data.code })}</p>
              </div>
            )}
          </section>

          <section className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink sm:p-6">
            <h2 className="text-lg font-semibold">{t("Comment ça marche")}</h2>
            <ol className="mt-4 space-y-4 text-sm">
              <Step icon={Share2} title={t("1. Partage ton lien")} text={t("Envoie-le à tes amis, colocs ou à ta famille.")} />
              <Step
                icon={UserPlus}
                title={t("2. Ton ami s'inscrit")}
                text={t("Il crée son compte avec ton lien et reçoit son premier mois Premium offert sur l'offre mensuelle.")}
              />
              <Step
                icon={Wallet}
                title={t("3. Tu gagnes 1 mois")}
                text={t("Dès que ton ami paie son premier mois, 1 mois Premium (3,99 €) est déduit de ta prochaine facture.")}
              />
            </ol>
            <p className="mt-4 text-xs text-muted-foreground">
              {t("Jusqu'à {cap} mois gagnés par an. Si tu n'es pas encore abonné, tes mois sont mis de côté et déduits dès que tu passes Premium.", {
                cap: data?.yearlyCap ?? 12,
              })}{" "}
              <Link href={locale === "en" ? "/en/terms" : "/cgu"} className="underline underline-offset-2">
                {t("Conditions")}
              </Link>
            </p>
          </section>
        </div>

        {user && data && (
          <aside className="h-fit space-y-3 rounded-2xl bg-brand-700 p-5 text-primary-foreground">
            <h2 className="text-sm text-primary-foreground/75">{t("Ton bilan")}</h2>
            <Stat label={t("Amis inscrits")} value={data.stats.signedUp} />
            <Stat label={t("Amis abonnés")} value={data.stats.subscribed} />
            <Stat label={t("Mois gagnés")} value={data.stats.monthsEarned} />
            {data.stats.monthsWaiting > 0 && (
              <p className="text-xs text-primary-foreground/80">
                {t("{count} mois en attente : ils seront déduits dès que tu passeras Premium.", { count: data.stats.monthsWaiting })}
              </p>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

function Step({ icon: Icon, title, text }: { icon: typeof Gift; title: string; text: string }) {
  return (
    <li className="flex gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span>
        <span className="block font-medium">{title}</span>
        <span className="text-muted-foreground">{text}</span>
      </span>
    </li>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-sm">{label}</span>
      <span className="tabular font-heading text-2xl font-black">{value}</span>
    </div>
  );
}
