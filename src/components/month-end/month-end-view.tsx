"use client";

import { AlertCircle, CalendarClock, Loader2, Refrigerator, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { UpgradeDialog } from "@/components/billing/upgrade-dialog";
import { PageHeader } from "@/components/layout/app-shell";
import { Chip } from "@/components/planner/preferences-form";
import { StockEditor } from "@/components/planner/stock-editor";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGeneratePlan } from "@/lib/actions/use-generate";
import { useUpdateProfile } from "@/lib/actions/use-update-profile";
import type { MealSlot, StockItem } from "@/lib/domain/types";
import { translateWarning } from "@/lib/i18n/engine-messages";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { useAppStore, useHydrated } from "@/lib/store/app-store";

const DAY_OPTIONS = [3, 4, 5] as const;
const BUDGET_OPTIONS = [5, 8, 10, 15, 20] as const;

/** Mode « fin de mois » : quelques jours de repas, surtout avec ce qu'il reste, pour un budget minimal. */
export function MonthEndView() {
  const hydrated = useHydrated();
  if (!hydrated) {
    return (
      <div className="container-page space-y-4 py-6">
        <Skeleton className="h-9 w-60" />
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }
  return <MonthEndForm />;
}

function MonthEndForm() {
  const t = useT();
  const f = useFmt();
  const router = useRouter();
  const profile = useAppStore((s) => s.profile);
  const updateProfile = useUpdateProfile();
  const [days, setDays] = useState<number>(4);
  const [budget, setBudget] = useState<number>(10);
  const [slots, setSlots] = useState<MealSlot[]>(profile.slots);
  const { generate, loading, error, limitReached, setLimitReached } = useGeneratePlan();
  const stock = profile.stock ?? [];

  const updateStock = (next: StockItem[]) => updateProfile((p) => ({ ...p, stock: next }));
  const toggleSlot = (s: MealSlot) => setSlots((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]));

  const onGenerate = async () => {
    if (slots.length === 0) return;
    const result = await generate({ ...profile, slots, days, budget, stock });
    if (!result) return;
    result.warnings.forEach((w) => toast.warning(translateWarning(w, t, f.euro), { duration: 8000 }));
    toast.success(t("Ton menu de fin de mois est prêt !"));
    router.push("/planning");
  };

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title="Mode fin de mois"
        description="Quelques jours de repas construits avec ce qu'il te reste, pour presque rien."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section aria-labelledby="me-stock" className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
            <h2 id="me-stock" className="mb-1 flex items-center gap-2 font-semibold">
              <Refrigerator className="size-4 text-brand-500" aria-hidden="true" />
              {t("Ce qu'il te reste (frigo, placard, congélateur)")}
            </h2>
            <p className="mb-4 text-sm text-muted-foreground">
              {t("Plus tu en indiques, moins il y aura de courses. Les basiques de placard de ton profil sont comptés automatiquement.")}
            </p>
            <StockEditor value={stock} onChange={updateStock} />
          </section>

          <section aria-labelledby="me-options" className="space-y-6 rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
            <h2 id="me-options" className="sr-only">
              {t("Options")}
            </h2>
            <fieldset className="space-y-3">
              <legend className="font-semibold">{t("Combien de jours tenir ?")}</legend>
              <div className="flex flex-wrap gap-2">
                {DAY_OPTIONS.map((d) => (
                  <Chip key={d} selected={days === d} onClick={() => setDays(d)}>
                    {t("{count} jours", { count: d })}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <fieldset className="space-y-3">
              <legend className="font-semibold">{t("Budget maximum pour ces jours")}</legend>
              <div className="flex flex-wrap gap-2">
                {BUDGET_OPTIONS.map((b) => (
                  <Chip key={b} selected={budget === b} onClick={() => setBudget(b)} className="tabular">
                    {f.euroRound(b)}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <fieldset className="space-y-3">
              <legend className="font-semibold">{t("Repas à prévoir chaque jour")}</legend>
              <div className="flex flex-wrap gap-2">
                {(["petit-dejeuner", "dejeuner", "diner"] as MealSlot[]).map((s) => (
                  <Chip key={s} selected={slots.includes(s)} onClick={() => toggleSlot(s)}>
                    {f.slot(s)}
                  </Chip>
                ))}
              </div>
              {slots.length === 0 && <p className="text-sm text-destructive">{t("Choisis au moins un repas.")}</p>}
            </fieldset>
          </section>
        </div>

        <aside>
          <div className="space-y-4 rounded-2xl bg-brand-700 p-6 text-primary-foreground lg:sticky lg:top-6">
            <p className="flex items-center gap-2 text-sm text-primary-foreground/70">
              <CalendarClock className="size-4" aria-hidden="true" />
              {t("Ton menu de fin de mois")}
            </p>
            <p className="tabular font-heading text-4xl font-black">{f.euroRound(budget)}</p>
            <ul className="space-y-1.5 text-sm text-primary-foreground/85">
              <li>{t("{count} repas sur {days} jours", { count: slots.length * days, days })}</li>
              <li>{t(profile.people > 1 ? "{count} personnes" : "{count} personne", { count: profile.people })}</li>
              <li>
                {stock.length > 0
                  ? t(stock.length > 1 ? "{count} produits déjà chez toi, utilisés en priorité" : "{count} produit déjà chez toi, utilisé en priorité", { count: stock.length })
                  : t("Aucun produit indiqué : ajoute ce qu'il te reste pour payer moins.")}
              </li>
            </ul>
            {error && (
              <Alert variant="destructive" className="rounded-xl">
                <AlertCircle />
                <AlertDescription>{t(error)}</AlertDescription>
              </Alert>
            )}
            <Button size="lg" variant="secondary" className="w-full" disabled={loading || slots.length === 0} onClick={() => void onGenerate()}>
              {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
              {loading ? t("Calcul du meilleur menu…") : t("Générer mon menu fin de mois")}
            </Button>
            <p className="text-xs text-primary-foreground/70">
              {t("Ton profil (régime, allergies, équipement) est appliqué. Ton menu de la semaine habituel n'est pas modifié : il reste dans ton historique.")}
            </p>
          </div>
        </aside>
      </div>
      <UpgradeDialog open={limitReached} onOpenChange={setLimitReached} reason="generation" />
    </div>
  );
}
