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
import { euro } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Cartes d'offres. `paymentsEnabled` est calculé côté serveur (clés Stripe
 * présentes) : sans configuration, les boutons de paiement l'indiquent
 * clairement au lieu de simuler un achat.
 */
export function PricingCards({ paymentsEnabled }: { paymentsEnabled: boolean }) {
  const router = useRouter();
  const { user, tier, configured } = useAccount();
  const [loading, setLoading] = useState<PaidOffer | null>(null);
  const [waiver, setWaiver] = useState(false);

  const subscribe = async (offer: PaidOffer) => {
    if (!paymentsEnabled) return;
    if (!waiver) {
      toast.error("Coche d'abord la case d'accès immédiat sous les offres.");
      return;
    }
    if (!user) {
      router.push(`/connexion?next=${encodeURIComponent("/tarifs")}`);
      return;
    }
    setLoading(offer);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offer, waiver: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Paiement indisponible.");
      window.location.assign(data.url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Paiement indisponible.");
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
              "relative flex flex-col rounded-3xl p-6 ring-1",
              highlight ? "bg-brand-700 text-primary-foreground ring-brand-700" : "bg-card ring-border",
            )}
          >
            {highlight && (
              <Badge className="absolute -top-3 left-6 bg-brand-300 text-brand-900">Le plus choisi</Badge>
            )}
            {key === "yearly" && (
              <Badge variant="secondary" className="absolute -top-3 left-6">
                −37 % vs mensuel
              </Badge>
            )}
            <h3 className="text-lg font-semibold">{offer.name}</h3>
            <p className={cn("text-sm", highlight ? "text-primary-foreground/70" : "text-muted-foreground")}>{offer.tagline}</p>
            <p className="tabular mt-5 text-4xl font-semibold">
              {offer.price === 0 ? "0 €" : euro(offer.price)}
              <span className={cn("text-base font-normal", highlight ? "text-primary-foreground/70" : "text-muted-foreground")}>
                {offer.period}
              </span>
            </p>
            <ul className="mt-6 flex-1 space-y-2.5 text-sm">
              {offer.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <Check className={cn("mt-0.5 size-4 shrink-0", highlight ? "text-brand-300" : "text-brand-500")} />
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {key === "free" ? (
                <Button asChild size="lg" variant="outline" className="w-full">
                  <Link href="/onboarding">Commencer gratuitement</Link>
                </Button>
              ) : tier === "premium" ? (
                <Button asChild size="lg" variant={highlight ? "secondary" : "default"} className="w-full">
                  <Link href="/profil">Gérer mon abonnement</Link>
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
                  {paymentsEnabled ? (key === "monthly" ? "Passer Premium" : "Choisir l'annuel") : "Paiement bientôt disponible"}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
      {paymentsEnabled && tier !== "premium" && (
        <div className="mx-auto flex max-w-2xl items-start gap-3 rounded-2xl bg-card p-4 text-sm ring-1 ring-border">
          <Checkbox id="waiver" checked={waiver} onCheckedChange={(v) => setWaiver(v === true)} className="mt-0.5" />
          <label htmlFor="waiver" className="leading-snug text-muted-foreground">
            Pour un abonnement Premium, je demande l&apos;accès immédiat au service et je reconnais perdre mon droit de
            rétractation de 14 jours. J&apos;accepte les{" "}
            <Link href="/cgu" className="underline">
              conditions générales
            </Link>
            . Résiliation possible à tout moment, effective en fin de période.
          </label>
        </div>
      )}
      {!paymentsEnabled && (
        <p className="text-center text-xs text-muted-foreground">
          Les paiements ne sont pas encore activés sur ce site : aucun prélèvement n&apos;est possible pour le moment.
        </p>
      )}
      {paymentsEnabled && !configured && (
        <p className="text-center text-xs text-muted-foreground">La création de compte est nécessaire pour s&apos;abonner.</p>
      )}
    </div>
  );
}
