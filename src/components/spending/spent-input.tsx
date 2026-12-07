"use client";

import { Check, Pencil, Receipt } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAccount } from "@/lib/account/account-provider";
import type { WeeklyPlan } from "@/lib/domain/types";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { useAppStore } from "@/lib/store/app-store";
import { pushActualSpent } from "@/lib/sync/cloud";

/** Parse un montant saisi (« 23,40 », « 23.4 », « 23 € »). */
export function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/[€\s]/g, "").replace(",", ".");
  if (!/^\d{1,5}(\.\d{0,2})?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) && n <= 10_000 ? Math.round(n * 100) / 100 : null;
}

/** Carte « Ton ticket de caisse » : montant réellement payé pour ce menu. */
export function SpentInput({ plan }: { plan: WeeklyPlan }) {
  const t = useT();
  const f = useFmt();
  const { user } = useAccount();
  const setActualSpent = useAppStore((s) => s.setActualSpent);
  const spent = plan.actualSpent ?? null;
  const [editing, setEditing] = useState(spent === null);
  const [draft, setDraft] = useState(spent === null ? "" : String(spent).replace(".", ","));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseAmount(draft);
    if (value === null) {
      toast.error(t("Montant invalide"));
      return;
    }
    setActualSpent(plan.id, value);
    if (user) void pushActualSpent(plan.remoteId, value);
    setEditing(false);
    toast.success(t("Montant enregistré"));
  };

  const diff = spent === null ? 0 : plan.input.budget - spent;

  return (
    <section className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
      <h2 className="flex items-center gap-2 font-semibold">
        <Receipt className="size-4 text-brand-500" aria-hidden="true" />
        {t("Ton ticket de caisse")}
      </h2>
      {editing ? (
        <form onSubmit={save} className="mt-3 space-y-2">
          <label htmlFor="actual-spent" className="text-sm text-muted-foreground">
            {t("Combien as-tu payé pour ces courses ?")}
          </label>
          <div className="flex gap-2">
            <Input
              id="actual-spent"
              inputMode="decimal"
              placeholder={t("ex. 23,40")}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="tabular"
            />
            <Button type="submit" aria-label={t("Enregistrer le montant")}>
              <Check />
            </Button>
          </div>
        </form>
      ) : (
        <div className="mt-3 space-y-1">
          <p className="flex items-center justify-between">
            <span className="tabular font-heading text-2xl font-black">{f.euro(spent ?? 0)}</span>
            <Button variant="ghost" size="icon-sm" onClick={() => setEditing(true)} aria-label={t("Modifier le montant")}>
              <Pencil />
            </Button>
          </p>
          <p className="text-sm text-muted-foreground">
            {diff >= 0
              ? t("{amount} de moins que ton budget", { amount: f.euro(diff) })
              : t("{amount} au-dessus de ton budget", { amount: f.euro(-diff) })}
          </p>
        </div>
      )}
      <Link href="/depenses" className="mt-3 inline-block text-sm font-medium text-brand-500 underline-offset-2 hover:underline">
        {t("Voir mes dépenses")}
      </Link>
    </section>
  );
}
