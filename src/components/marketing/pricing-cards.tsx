"use client";

import { Check, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account/account-provider";
import { OFFERS, type PaidOffer } from "@/lib/billing/plans";
import { fmtFor } from "@/lib/i18n/use-fmt";
import { useLocale } from "@/lib/i18n/use-locale";
import { translate, type Locale } from "@/lib/i18n/locale";
import { EN } from "@/lib/i18n/messages-en";
import { cn } from "@/lib/utils";

/**
 * Cartes d'offres. `paymentsEnabled` est calculé côté serveur (clés Stripe
 * présentes) : sans configuration, les boutons de paiement l'indiquent
 * clairement au lieu de simuler un achat.
 * `locale` force la langue (page /tarifs ou /en/pricing) quelle que soit la préférence enregistrée.
 */
export function PricingCards({ paymentsEnabled, locale: forced }: { paymentsEnabled: boolean; locale?: Locale }) {
  const router = useRouter();
  const preferred = useLocale();
  const locale = forced ?? preferred;
  const en = locale === "en";
  const t = (text: string, params?: Record<string, string | number>) => translate(EN, locale, text, params);
  const f = fmtFor(locale);
  const pricingPath = en ? "/en/pricing" : "/tarifs";
  const { user, tier, configured } = useAccount();
  const [loading, setLoading] = useState<PaidOffer | null>(null);
  const [waiver, setWaiver] = useState(false);

  const subscribe = async (offer: PaidOffer) => {
    if (!paymentsEnabled) return;
    if (!waiver) {
      toast.error(t("Coche d'abord la case d'accès immédiat sous les offres."));
      return;
    }
    if (!user) {
      router.push(`/connexion?next=${encodeURIComponent(pricingPath)}`);
      return;
    }
    setLoading(offer);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offer, waiver: true, locale }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? t("Paiement indisponible."));
      window.location.assign(data.url);
    } catch (e) {
      toast.error(e instanceof Error ? t(e.message) : t("Paiement indisponible."));
      setLoading(null);
    }
  };

  const cards = [
    { key: "free" as const, offer: OFFERS.free, highlight: false },
    { key: "monthly" as const, offer: OFFERS.monthly, highlight: true },
    { key: "yearly" as const, offer: OFFERS.yearly, highlight: false },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map(({ key, offer, highlight }) => (
          <div
            key={key}
            className={cn(
              "relative flex flex-col rounded-3xl p-6 ring-2 ring-ink",
              highlight ? "bg-ink text-primary-foreground shadow-hard-lg shadow-tomato" : "bg-card",
            )}
          >
            {highlight && (
              <Badge className="absolute -top-3 left-6 bg-brand-300 text-brand-900">{t("Le plus choisi")}</Badge>
            )}
            {key === "yearly" && (
              <Badge variant="secondary" className="absolute -top-3 left-6">
                {t("−37 % vs mensuel")}
              </Badge>
            )}
            <h3 className="text-lg font-semibold">{t(offer.name)}</h3>
            <p className={cn("text-sm", highlight ? "text-primary-foreground/70" : "text-muted-foreground")}>{t(offer.tagline)}</p>
            <p className="tabular mt-5 font-heading text-4xl font-black">
              {offer.price === 0 ? (en ? "€0" : "0 €") : f.euro(offer.price)}
              <span className={cn("text-base font-normal", highlight ? "text-primary-foreground/70" : "text-muted-foreground")}>
                {offer.period && t(offer.period)}
              </span>
            </p>
            <ul className="mt-6 flex-1 space-y-2.5 text-sm">
              {offer.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <Check className={cn("mt-0.5 size-4 shrink-0", highlight ? "text-brand-300" : "text-brand-500")} />
                  {t(feature)}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {key === "free" ? (
                <Button asChild size="lg" variant="outline" className="w-full">
                  <Link href="/onboarding">{t("Commencer gratuitement")}</Link>
                </Button>
              ) : tier === "premium" ? (
                <Button asChild size="lg" variant={highlight ? "secondary" : "default"} className="w-full">
                  <Link href="/profil">{t("Gérer mon abonnement")}</Link>
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant={highlight ? "secondary" : "default"}
                  className="w-full"
                  disabled={!paymentsEnabled || !waiver || loading !== null}
                  onClick={() => void subscribe(key)}
                >
                  {loading === key && <Loader2 className="animate-spin" />}
                  {paymentsEnabled ? (key === "monthly" ? t("Passer Premium") : t("Choisir l'annuel")) : t("Paiement bientôt disponible")}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
      {paymentsEnabled && tier !== "premium" && (
        <div className="mx-auto flex max-w-2xl items-start gap-3 rounded-2xl bg-card p-4 text-sm ring-[1.5px] ring-ink">
          <Checkbox id="waiver" checked={waiver} onCheckedChange={(v) => setWaiver(v === true)} className="mt-0.5" />
          <label htmlFor="waiver" className="leading-snug text-muted-foreground">
            {t(
              "Pour un abonnement Premium, je demande l'accès immédiat au service et je reconnais perdre mon droit de rétractation de 14 jours. J'accepte les",
            )}{" "}
            <Link href={en ? "/en/terms" : "/cgu"} className="underline">
              {t("conditions générales")}
            </Link>
            {t(". Résiliation possible à tout moment, effective en fin de période.")}
          </label>
        </div>
      )}
      {!paymentsEnabled && (
        <p className="text-center text-xs text-muted-foreground">
          {t("Les paiements ne sont pas encore activés sur ce site : aucun prélèvement n'est possible pour le moment.")}
        </p>
      )}
      {paymentsEnabled && !configured && (
        <p className="text-center text-xs text-muted-foreground">{t("La création de compte est nécessaire pour s'abonner.")}</p>
      )}
    </div>
  );
}
