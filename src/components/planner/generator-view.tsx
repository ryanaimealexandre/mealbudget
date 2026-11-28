"use client";

import { AlertCircle, Loader2, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { UpgradeDialog } from "@/components/billing/upgrade-dialog";
import { PageHeader } from "@/components/layout/app-shell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccount } from "@/lib/account/account-provider";
import { useGeneratePlan } from "@/lib/actions/use-generate";
import { LIMITS } from "@/lib/billing/plans";
import type { GeneratorInput } from "@/lib/domain/types";
import { euroRound, SLOT_LABELS } from "@/lib/format";
import { useAppStore, useHydrated, weeklyUsage } from "@/lib/store/app-store";
import { pushPreferences } from "@/lib/sync/cloud";
import { PreferencesForm, preferencesErrors } from "./preferences-form";

export function GeneratorView() {
  const hydrated = useHydrated();
  if (!hydrated) return <GeneratorSkeleton />;
  return <GeneratorForm />;
}

function GeneratorSkeleton() {
  return (
    <div className="container-page space-y-6 py-6">
      <Skeleton className="h-9 w-64" />
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-2xl" />
      ))}
    </div>
  );
}

function GeneratorForm() {
  const router = useRouter();
  const account = useAccount();
  const profile = useAppStore((s) => s.profile);
  const setProfile = useAppStore((s) => s.setProfile);
  const usage = useAppStore((s) => s.usage);
  const [draft, setDraft] = useState<GeneratorInput>(profile);
  const { generate, loading, error, limitReached, setLimitReached } = useGeneratePlan();
  const validation = preferencesErrors(draft);
  const used = weeklyUsage(usage).generations;
  const remaining = Math.max(0, LIMITS.free.generationsPerWeek - used);

  const onSubmit = async () => {
    if (validation) return;
    setProfile(draft);
    if (account.user) void pushPreferences(draft, useAppStore.getState().priceOverrides);
    const result = await generate(draft);
    if (!result) return;
    result.warnings.forEach((w) => toast.warning(w, { duration: 8000 }));
    toast.success("Ton menu de la semaine est prêt !");
    router.push("/planning");
  };

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title="Générer mon menu"
        description="Indique tes contraintes : on s'occupe du reste, liste de courses comprise."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <form
          className="rounded-2xl bg-card p-5 ring-1 ring-border sm:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          <PreferencesForm value={draft} onChange={setDraft} />
          {/* Bouton intégré au formulaire (ordinateur) */}
          <div className="mt-10 hidden lg:block">
            {error && <ErrorBox message={error} />}
            <Button type="submit" size="lg" disabled={loading || Boolean(validation)} className="w-full">
              {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
              {loading ? "Calcul du meilleur menu…" : "Générer mon menu"}
            </Button>
          </div>
        </form>

        <aside className="hidden lg:block">
          <div className="sticky top-6 space-y-4 rounded-2xl bg-brand-700 p-6 text-primary-foreground">
            <p className="text-sm text-primary-foreground/70">Ton menu</p>
            <p className="tabular text-4xl font-semibold">{euroRound(draft.budget || 0)}</p>
            <ul className="space-y-1.5 text-sm text-primary-foreground/85">
              <li>
                {draft.people} {draft.people > 1 ? "personnes" : "personne"}
              </li>
              <li>{draft.slots.map((s) => SLOT_LABELS[s]).join(" · ") || "Aucun repas"}</li>
              <li>{draft.slots.length * 7} repas sur 7 jours</li>
              <li>Max {draft.maxPrepMinutes} min par repas</li>
              {(draft.stock?.length ?? 0) > 0 && (
                <li>
                  {draft.stock!.length} produit{draft.stock!.length > 1 ? "s" : ""} déjà chez toi, utilisé
                  {draft.stock!.length > 1 ? "s" : ""} en priorité
                </li>
              )}
            </ul>
            {!account.user && account.tier === "free" && (
              <p className="rounded-xl bg-white/10 p-3 text-xs text-primary-foreground/80">
                Offre gratuite : {remaining} génération{remaining > 1 ? "s" : ""} restante{remaining > 1 ? "s" : ""} cette semaine.
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Barre d'action fixe (mobile / tablette) */}
      <div className="fixed inset-x-0 bottom-[68px] z-30 border-t border-border/70 bg-background/95 p-3 backdrop-blur-lg lg:hidden">
        {error && <ErrorBox message={error} />}
        {validation && <p className="mb-2 text-center text-sm text-destructive">{validation}</p>}
        <Button size="lg" className="w-full" disabled={loading || Boolean(validation)} onClick={() => void onSubmit()}>
          {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {loading ? "Calcul du meilleur menu…" : `Générer · ${euroRound(draft.budget || 0)} · ${draft.slots.length * 7} repas`}
        </Button>
      </div>

      <UpgradeDialog open={limitReached} onOpenChange={setLimitReached} reason="generation" />
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <Alert variant="destructive" className="mb-3 rounded-xl">
      <AlertCircle />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
