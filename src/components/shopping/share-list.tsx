"use client";

import { Copy, Link2Off, Loader2, Share2, Users } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAccount } from "@/lib/account/account-provider";
import type { WeeklyPlan } from "@/lib/domain/types";
import { EMPTY_SHOPPING_STATE, type ShoppingUserState } from "@/lib/engine";
import { useT } from "@/lib/i18n/use-locale";
import { useAppStore } from "@/lib/store/app-store";
import { pendingShoppingIds } from "@/lib/sync/cloud";
import { mergeShopping, sameShopping } from "@/lib/sync/shopping-merge";

const POLL_MS = 5000;

/**
 * Lien de partage de la liste + rafraîchissement automatique tant qu'elle est partagée
 * (les coches faites par un proche apparaissent en quelques secondes).
 */
export function useSharedList(plan: WeeklyPlan) {
  const { user } = useAccount();
  const remoteId = plan.remoteId;
  const [shareToken, setShareToken] = useState<string | null | undefined>(undefined);

  const refresh = useCallback(async () => {
    if (!remoteId) return;
    try {
      const res = await fetch(`/api/plans/${remoteId}/shopping`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { state: ShoppingUserState; shareToken: string | null };
      setShareToken(data.shareToken);
      const store = useAppStore.getState();
      const local = store.shopping[plan.id] ?? EMPTY_SHOPPING_STATE;
      const merged = mergeShopping(local, data.state, pendingShoppingIds(remoteId));
      if (!sameShopping(merged, local)) store.setShoppingState(plan.id, merged);
    } catch {
      // hors ligne : l'état local reste la référence
    }
  }, [remoteId, plan.id]);

  useEffect(() => {
    if (!user || !remoteId) return;
    const first = setTimeout(() => void refresh(), 0);
    return () => clearTimeout(first);
  }, [user, remoteId, refresh]);

  useEffect(() => {
    if (!user || !remoteId || !shareToken) return;
    const tick = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const id = setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [user, remoteId, shareToken, refresh]);

  return { shareToken, setShareToken, canShare: Boolean(user && remoteId), signedIn: Boolean(user) };
}

export function ShareListButton({ plan, shared }: { plan: WeeklyPlan; shared: ReturnType<typeof useSharedList> }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const { shareToken, setShareToken, canShare, signedIn } = shared;
  const url = shareToken ? `${window.location.origin}/liste/${shareToken}` : "";

  const create = async () => {
    if (!plan.remoteId) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/plans/${plan.remoteId}/share`, { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { shareToken?: string };
      if (!res.ok || !data.shareToken) throw new Error();
      setShareToken(data.shareToken);
    } catch {
      toast.error(t("Impossible de créer le lien de partage."));
    } finally {
      setBusy(false);
    }
  };

  const revoke = async () => {
    if (!plan.remoteId) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/plans/${plan.remoteId}/share`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setShareToken(null);
      toast(t("Lien désactivé : il ne fonctionne plus."));
    } catch {
      toast.error(t("Impossible de désactiver le lien."));
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("Lien copié"));
    } catch {
      toast.error(t("Impossible de copier le lien sur cet appareil."));
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title: t("Notre liste de courses"), text: t("On fait les courses ensemble ? Coche ce que tu prends :"), url });
    } catch {
      // partage annulé
    }
  };

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {shareToken ? <Users /> : <Share2 />}
        {shareToken ? t("Partagée") : t("Partager")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("Faire les courses à plusieurs")}</DialogTitle>
            <DialogDescription>
              {t("Envoie le lien à ton coloc ou ta famille : chacun coche ce qu'il met dans le panier, la liste se met à jour chez tout le monde. Pas besoin de compte pour l'ouvrir.")}
            </DialogDescription>
          </DialogHeader>

          {!signedIn ? (
            <p className="text-sm">
              {t("Le partage nécessite un compte gratuit, pour que la liste soit enregistrée en ligne.")}{" "}
              <Link href="/inscription" className="font-medium text-brand-500 underline-offset-2 hover:underline">
                {t("Créer un compte")}
              </Link>
            </p>
          ) : !canShare ? (
            <p className="text-sm text-muted-foreground">{t("Cette liste n'est pas encore enregistrée dans ton compte. Réessaie dans un instant.")}</p>
          ) : shareToken ? (
            <div className="space-y-3">
              <label htmlFor="share-url" className="sr-only">
                {t("Lien de partage")}
              </label>
              <div className="flex gap-2">
                <Input id="share-url" readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="text-sm" />
                <Button variant="secondary" onClick={copy} aria-label={t("Copier le lien")}>
                  <Copy />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                {t("Toute personne qui a ce lien peut voir la liste et cocher des produits. Tu peux le désactiver à tout moment.")}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{t("Aucun lien actif pour le moment.")}</p>
          )}

          <DialogFooter className="gap-2 sm:justify-between">
            {canShare && shareToken ? (
              <>
                <Button variant="ghost" onClick={revoke} disabled={busy}>
                  <Link2Off />
                  {t("Désactiver le lien")}
                </Button>
                {typeof navigator !== "undefined" && "share" in navigator && (
                  <Button onClick={nativeShare}>
                    <Share2 />
                    {t("Envoyer")}
                  </Button>
                )}
              </>
            ) : canShare ? (
              <Button onClick={create} disabled={busy} className="sm:ml-auto">
                {busy ? <Loader2 className="animate-spin" /> : <Share2 />}
                {t("Créer le lien de partage")}
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
