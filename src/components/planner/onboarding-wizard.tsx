"use client";

import { ArrowLeft, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { UpgradeDialog } from "@/components/billing/upgrade-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccount } from "@/lib/account/account-provider";
import { translateWarning } from "@/lib/i18n/engine-messages";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { useGeneratePlan } from "@/lib/actions/use-generate";
import type { GeneratorInput } from "@/lib/domain/types";
import { useAppStore, useHydrated } from "@/lib/store/app-store";
import { pushPreferences } from "@/lib/sync/cloud";
import { PreferencesForm, preferencesErrors, type PreferencesSection } from "./preferences-form";

const STEPS: { title: string; subtitle: string; sections: PreferencesSection[] }[] = [
  { title: "Ton budget", subtitle: "Combien veux-tu dépenser en courses cette semaine ?", sections: ["budget", "people"] },
  { title: "Ta cuisine", subtitle: "On ne te proposera que des recettes réalisables.", sections: ["slots", "equipment", "temperature", "time"] },
  { title: "Tes goûts", subtitle: "Régime, allergies et aliments à éviter.", sections: ["diet", "allergens", "excluded"] },
  {
    title: "Tes placards",
    subtitle: "Ce que tu as déjà sera utilisé en priorité et ne sera pas racheté.",
    sections: ["stock", "pantry", "stores"],
  },
];

export function OnboardingWizard() {
  const hydrated = useHydrated();
  if (!hydrated) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-2 w-full" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }
  return <Wizard />;
}

function Wizard() {
  const router = useRouter();
  const account = useAccount();
  const profile = useAppStore((s) => s.profile);
  const setProfile = useAppStore((s) => s.setProfile);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<GeneratorInput>(profile);
  const { generate, loading, error, limitReached, setLimitReached } = useGeneratePlan();
  const current = STEPS[step];
  const last = step === STEPS.length - 1;
  const validation = preferencesErrors(draft);
  const t = useT();
  const f = useFmt();

  const finish = async () => {
    if (validation) {
      toast.error(t(validation));
      return;
    }
    setProfile(draft);
    completeOnboarding();
    if (account.user) void pushPreferences(draft, useAppStore.getState().priceOverrides);
    const result = await generate(draft);
    if (!result) return;
    result.warnings.forEach((w) => toast.warning(translateWarning(w, t, f.euro), { duration: 8000 }));
    toast.success(t("Ton menu de la semaine est prêt !"));
    router.push("/planning");
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{t("Étape {step} sur {total}", { step: step + 1, total: STEPS.length })}</span>
          <button
            type="button"
            className="underline-offset-4 hover:underline"
            onClick={() => {
              setProfile(draft);
              completeOnboarding();
              router.push("/tableau-de-bord");
            }}
          >
            {t("Passer")}
          </button>
        </div>
        <Progress value={((step + 1) / STEPS.length) * 100} className="h-1.5 [&>[data-slot=progress-indicator]]:bg-brand-500" aria-label={t("Progression")} />
      </div>

      <div key={step} className="animate-fade-up space-y-2">
        <h1 className="text-3xl font-semibold">{t(current.title)}</h1>
        <p className="text-muted-foreground">{t(current.subtitle)}</p>
      </div>

      <div key={`form-${step}`} className="animate-fade-up rounded-2xl bg-card p-5 ring-[1.5px] ring-ink sm:p-7">
        <PreferencesForm value={draft} onChange={setDraft} sections={current.sections} />
      </div>

      {error && (
        <Alert variant="destructive" className="rounded-xl">
          <AlertDescription>{t(error)}</AlertDescription>
        </Alert>
      )}

      <div className="flex gap-3">
        {step > 0 && (
          <Button variant="outline" size="lg" onClick={() => setStep((s) => s - 1)} disabled={loading}>
            <ArrowLeft />
            {t("Retour")}
          </Button>
        )}
        {last ? (
          <Button size="lg" className="flex-1" onClick={() => void finish()} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
            {loading ? t("Calcul de ton menu…") : t("Générer mon menu")}
          </Button>
        ) : (
          <Button
            size="lg"
            className="flex-1"
            onClick={() => {
              if (step === 0 && (draft.budget < 5 || draft.budget > 500)) {
                toast.error(t("Indique un budget entre 5 et 500 €."));
                return;
              }
              if (step === 1 && draft.slots.length === 0) {
                toast.error(t("Choisis au moins un repas par jour."));
                return;
              }
              setStep((s) => s + 1);
            }}
          >
            {t("Continuer")}
            <ArrowRight />
          </Button>
        )}
      </div>

      <UpgradeDialog open={limitReached} onOpenChange={setLimitReached} reason="generation" />
    </div>
  );
}
