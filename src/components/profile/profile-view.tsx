"use client";

import { Loader2, Lock, LogOut, RotateCcw, Save, Search, Trash2, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { PageHeader, usePricingHref } from "@/components/layout/app-shell";
import { PreferencesForm, preferencesErrors } from "@/components/planner/preferences-form";
import { ReminderSettings } from "@/components/reminders/reminder-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccount } from "@/lib/account/account-provider";
import { INGREDIENTS } from "@/lib/catalog";
import type { GeneratorInput } from "@/lib/domain/types";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { PRICE_DISCLAIMER } from "@/lib/site";
import { useAppStore, useHydrated } from "@/lib/store/app-store";
import { pushPreferences } from "@/lib/sync/cloud";

export function ProfileView() {
  const hydrated = useHydrated();
  const t = useT();
  if (!hydrated) {
    return (
      <div className="container-page space-y-4 py-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }
  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader title={t("Profil & réglages")} description={t("Ton compte, tes préférences alimentaires et tes prix.")} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <FoodProfile />
          <PriceOverrides />
        </div>
        <div className="space-y-6">
          <AccountCard />
          <ReminderSettings />
          <SavedProfiles />
          <LocalData />
        </div>
      </div>
    </div>
  );
}

function Card({ title, children, description }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function AccountCard() {
  const { configured, user, tier, signOut, refresh, loading } = useAccount();
  const params = useSearchParams();
  const router = useRouter();
  const [portalLoading, setPortalLoading] = useState(false);
  const checkout = params.get("checkout");
  const checkoutSession = params.get("session_id");
  const portalReturn = params.get("portail") === "retour";
  const synced = useRef(false);
  const [subInfo, setSubInfo] = useState<{ offer: string | null; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean } | null>(null);

  const returningFromStripe = checkout === "success" || portalReturn;
  const t = useT();
  const f = useFmt();
  const pricingHref = usePricingHref();

  // Détail de l'abonnement (offre, échéance, résiliation programmée).
  const [subVersion, setSubVersion] = useState(0);
  useEffect(() => {
    if (tier !== "premium" || returningFromStripe) return;
    let cancelled = false;
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { subscription?: typeof subInfo }) => {
        if (!cancelled) setSubInfo(d.subscription ?? null);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [tier, returningFromStripe, subVersion]);

  // Au retour de Stripe (paiement ou portail), on relit l'abonnement côté serveur
  // pour que Premium soit à jour même si le webhook n'est pas encore arrivé.
  // Exécuté une seule fois (ref) et jamais annulé : le nettoyage de l'URL doit toujours avoir lieu.
  useEffect(() => {
    if (!returningFromStripe || synced.current) return;
    synced.current = true;
    (async () => {
      try {
        const res = await fetch("/api/stripe/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(checkout === "success" && checkoutSession ? { sessionId: checkoutSession } : {}),
        });
        const data = (await res.json().catch(() => ({}))) as { tier?: string };
        await refresh();
        if (checkout === "success") {
          if (data.tier === "premium") toast.success(t("Bienvenue dans Premium ! Tout est débloqué."));
          else toast.message(t("Paiement reçu. L'activation de Premium peut prendre quelques instants."));
        } else if (res.ok) {
          toast.success(t("Abonnement mis à jour."));
        }
      } finally {
        router.replace("/profil");
        setSubVersion((v) => v + 1);
      }
    })();
  }, [returningFromStripe, checkout, checkoutSession, refresh, router, t]);

  const openPortal = async () => {
    setPortalLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: f.locale }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? t("Portail indisponible."));
      window.location.assign(data.url);
    } catch (e) {
      toast.error(e instanceof Error ? t(e.message) : t("Portail indisponible."));
      setPortalLoading(false);
    }
  };

  return (
    <Card title={t("Compte")}>
      {!configured ? (
        <div className="space-y-2 text-sm text-muted-foreground">
          <p className="flex items-center gap-2 font-medium text-foreground">
            <UserRound className="size-4" />
            {t("Mode local")}
          </p>
          <p>{t("Tes menus et préférences sont enregistrés uniquement dans ce navigateur.")}</p>
          <p className="text-xs">{t("Les comptes utilisateurs seront disponibles une fois l'authentification configurée sur ce site.")}</p>
        </div>
      ) : loading ? (
        <Skeleton className="h-20 rounded-xl" />
      ) : user ? (
        <div className="space-y-4">
          <div>
            <p className="truncate text-sm font-medium">{user.email}</p>
            <Badge className={tier === "premium" ? "mt-2 bg-brand-700 text-primary-foreground" : "mt-2"} variant={tier === "premium" ? "default" : "secondary"}>
              {tier === "premium" ? "Premium" : t("Offre gratuite")}
            </Badge>
          </div>
          {tier === "premium" && subInfo?.currentPeriodEnd && (
            <p className="text-sm text-muted-foreground">
              {subInfo.offer === "yearly" ? t("Annuel") : t("Mensuel")} ·{" "}
              {t(subInfo.cancelAtPeriodEnd ? "résilié, actif jusqu'au {date}" : "renouvellement le {date}", {
                date: new Date(subInfo.currentPeriodEnd).toLocaleDateString(f.locale === "en" ? "en-GB" : "fr-FR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
              })}
            </p>
          )}
          {tier === "premium" ? (
            <Button variant="outline" className="w-full" onClick={() => void openPortal()} disabled={portalLoading}>
              {portalLoading && <Loader2 className="animate-spin" />}
              {t("Gérer mon abonnement")}
            </Button>
          ) : (
            <Button asChild className="w-full">
              <Link href={pricingHref}>{t("Passer Premium")}</Link>
            </Button>
          )}
          <Button
            variant="ghost"
            className="w-full"
            onClick={async () => {
              await signOut();
              toast(t("Tu es déconnecté."));
            }}
          >
            <LogOut />
            {t("Se déconnecter")}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">{t("Crée un compte pour retrouver tes menus sur tous tes appareils.")}</p>
          <Button asChild className="w-full">
            <Link href="/inscription">{t("Créer un compte")}</Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/connexion">{t("Se connecter")}</Link>
          </Button>
        </div>
      )}
    </Card>
  );
}

function FoodProfile() {
  const { user } = useAccount();
  const profile = useAppStore((s) => s.profile);
  const setProfile = useAppStore((s) => s.setProfile);
  const [draft, setDraft] = useState<GeneratorInput>(profile);
  const dirty = JSON.stringify(draft) !== JSON.stringify(profile);
  const error = preferencesErrors(draft);
  const t = useT();

  return (
    <Card title={t("Profil alimentaire")} description={t("Utilisé par défaut pour générer tes menus.")}>
      <PreferencesForm value={draft} onChange={setDraft} />
      <div className="sticky bottom-[76px] mt-8 flex flex-col gap-2 rounded-xl bg-card/95 py-2 backdrop-blur sm:flex-row lg:bottom-4">
        <Button
          size="lg"
          disabled={!dirty || Boolean(error)}
          onClick={() => {
            setProfile(draft);
            if (user) void pushPreferences(draft, useAppStore.getState().priceOverrides);
            toast.success(t("Profil enregistré"));
          }}
        >
          <Save />
          {t("Enregistrer")}
        </Button>
        {dirty && (
          <Button size="lg" variant="ghost" onClick={() => setDraft(profile)}>
            {t("Annuler les modifications")}
          </Button>
        )}
        {error && <p className="self-center text-sm text-destructive">{t(error)}</p>}
      </div>
    </Card>
  );
}

function SavedProfiles() {
  const { tier } = useAccount();
  const saved = useAppStore((s) => s.savedProfiles);
  const profile = useAppStore((s) => s.profile);
  const saveProfileAs = useAppStore((s) => s.saveProfileAs);
  const deleteSavedProfile = useAppStore((s) => s.deleteSavedProfile);
  const setProfile = useAppStore((s) => s.setProfile);
  const [name, setName] = useState("");
  const locked = tier !== "premium";
  const t = useT();
  const pricingHref = usePricingHref();

  return (
    <Card title={t("Profils alimentaires")} description={t("Enregistre plusieurs profils (colocation, famille, régime spécifique).")}>
      {locked ? (
        <div className="space-y-3 rounded-xl bg-muted p-4 text-sm">
          <p className="flex items-center gap-2 font-medium">
            <Lock className="size-4" />
            {t("Fonction Premium")}
          </p>
          <p className="text-muted-foreground">{t("Passe Premium pour enregistrer et basculer entre plusieurs profils.")}</p>
          <Button asChild size="sm" variant="secondary">
            <Link href={pricingHref}>{t("Voir Premium")}</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              saveProfileAs(name.trim(), profile);
              setName("");
              toast.success(t("Profil enregistré"));
            }}
          >
            <label htmlFor="profile-name" className="sr-only">
              {t("Nom du profil")}
            </label>
            <Input id="profile-name" placeholder={t("Nom (ex. Coloc)")} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
            <Button type="submit" disabled={!name.trim()}>
              {t("Enregistrer")}
            </Button>
          </form>
          <ul className="divide-y">
            {saved.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                <span className="truncate">{p.name}</span>
                <span className="flex gap-1">
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      setProfile(p.input);
                      toast.success(t("Profil « {name} » activé", { name: p.name }));
                    }}
                  >
                    {t("Utiliser")}
                  </Button>
                  <Button size="icon-xs" variant="ghost" aria-label={t("Supprimer {name}", { name: p.name })} onClick={() => deleteSavedProfile(p.id)}>
                    <Trash2 />
                  </Button>
                </span>
              </li>
            ))}
            {saved.length === 0 && <li className="py-2 text-sm text-muted-foreground">{t("Aucun profil enregistré.")}</li>}
          </ul>
        </div>
      )}
    </Card>
  );
}

function PriceOverrides() {
  const { user } = useAccount();
  const overrides = useAppStore((s) => s.priceOverrides);
  const setPriceOverride = useAppStore((s) => s.setPriceOverride);
  const [query, setQuery] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const t = useT();
  const f = useFmt();

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const name = (id: string) => f.ingredientName(id);
    return INGREDIENTS.filter((i) => !q || name(i.id).toLowerCase().includes(q)).sort(
      (a, b) => Number(b.id in overrides) - Number(a.id in overrides) || name(a.id).localeCompare(name(b.id), f.locale),
    );
  }, [query, overrides, f]);

  const commit = (id: string, value: string | null) => {
    if (value === null) {
      setPriceOverride(id, null);
    } else {
      const n = Number(value.replace(",", "."));
      if (!Number.isFinite(n) || n < 0 || n > 1000) {
        toast.error(t("Prix invalide"));
        return;
      }
      setPriceOverride(id, Math.round(n * 100) / 100);
    }
    setDrafts((d) => {
      const next = { ...d };
      delete next[id];
      return next;
    });
    if (user) void pushPreferences(useAppStore.getState().profile, useAppStore.getState().priceOverrides);
  };

  return (
    <Card title={t("Mes prix")} description={t("Remplace les prix indicatifs par ceux de ton magasin : menus et listes sont recalculés.")}>
      <div className="relative mb-4 max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <label htmlFor="price-search" className="sr-only">
          {t("Rechercher un produit")}
        </label>
        <Input id="price-search" placeholder={t("Rechercher un produit…")} value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
      </div>
      <div className="max-h-[420px] overflow-y-auto rounded-xl ring-1 ring-border">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-muted text-left text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                {t("Produit")}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {t("Indicatif")}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {t("Mon prix")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((i) => {
              const custom = overrides[i.id];
              const draft = drafts[i.id];
              return (
                <tr key={i.id}>
                  <td className="px-3 py-2">
                    <span className="block">{f.ingredientName(i.id)}</span>
                    <span className="text-xs text-muted-foreground">{f.packLabel(i.id)}</span>
                  </td>
                  <td className="tabular px-3 py-2 text-right text-muted-foreground">{f.euro(i.pack.price)}</td>
                  <td className="px-3 py-2">
                    <form
                      className="flex items-center justify-end gap-1"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (draft !== undefined) commit(i.id, draft === "" ? null : draft);
                      }}
                    >
                      <label htmlFor={`p-${i.id}`} className="sr-only">
                        {t("Mon prix pour {name}", { name: f.ingredientName(i.id) })}
                      </label>
                      <Input
                        id={`p-${i.id}`}
                        inputMode="decimal"
                        placeholder="—"
                        value={draft ?? (custom !== undefined ? String(custom) : "")}
                        onChange={(e) => setDrafts((d) => ({ ...d, [i.id]: e.target.value }))}
                        onBlur={() => draft !== undefined && commit(i.id, draft === "" ? null : draft)}
                        className="tabular h-8 w-20 rounded-lg text-right text-sm"
                      />
                      {custom !== undefined && (
                        <Button type="button" size="icon-xs" variant="ghost" aria-label={t("Revenir au prix indicatif pour {name}", { name: f.ingredientName(i.id) })} onClick={() => commit(i.id, null)}>
                          <RotateCcw />
                        </Button>
                      )}
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{t(PRICE_DISCLAIMER)}</p>
    </Card>
  );
}

function LocalData() {
  const resetAll = useAppStore((s) => s.resetAll);
  const [open, setOpen] = useState(false);
  const t = useT();
  return (
    <Card title={t("Données sur cet appareil")} description={t("Menus, listes et préférences enregistrés dans ce navigateur.")}>
      <Button variant="destructive" className="w-full" onClick={() => setOpen(true)}>
        <Trash2 />
        {t("Effacer les données locales")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{t("Effacer les données de cet appareil ?")}</DialogTitle>
            <DialogDescription>
              {t(
                "Tes menus, listes de courses, prix personnalisés et préférences enregistrés dans ce navigateur seront supprimés. Les données de ton compte en ligne ne sont pas concernées.",
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t("Annuler")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                resetAll();
                setOpen(false);
                toast.success(t("Données locales effacées"));
              }}
            >
              {t("Effacer")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
