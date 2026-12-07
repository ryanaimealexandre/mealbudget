"use client";

import { AlertCircle, Clock, Leaf, PiggyBank, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RecipeVisual } from "@/components/recipe/recipe-visual";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { FetchOptionsResult } from "@/lib/actions/use-replace";
import { getRecipe } from "@/lib/catalog";
import type { PlannedMeal } from "@/lib/domain/types";
import type { ReplacementOption, ReplacementReason } from "@/lib/engine";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { cn } from "@/lib/utils";

const REASONS: Record<ReplacementReason, { label: string; icon: typeof PiggyBank }> = {
  "moins-chere": { label: "Moins chère", icon: PiggyBank },
  "plus-rapide": { label: "Plus rapide", icon: Zap },
  "plus-simple": { label: "Plus simple", icon: Leaf },
};

type Props = {
  meal: (PlannedMeal & { index: number }) | null;
  onClose: () => void;
  fetchOptions: (mealIndex: number) => Promise<FetchOptionsResult>;
  onApply: (mealIndex: number, recipeId: string) => Promise<void>;
  onLimit: () => void;
};

export function ReplaceDialog({ meal, onClose, fetchOptions, onApply, onLimit }: Props) {
  const [state, setState] = useState<
    { status: "loading" } | { status: "error"; message: string } | { status: "ready"; options: ReplacementOption[] }
  >({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const t = useT();
  const f = useFmt();

  useEffect(() => {
    if (!meal) return;
    let cancelled = false;
    fetchOptions(meal.index).then((res) => {
      if (cancelled) return;
      if (res.ok) setState({ status: "ready", options: res.options });
      else if (res.limit) {
        onClose();
        onLimit();
      } else setState({ status: "error", message: res.error });
    });
    return () => {
      cancelled = true;
      setState({ status: "loading" });
    };
  }, [meal, attempt, fetchOptions, onClose, onLimit]);

  const current = meal ? getRecipe(meal.recipeId) : null;

  return (
    <Dialog open={Boolean(meal)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("Remplacer ce repas")}</DialogTitle>
          {meal && current && (
            <DialogDescription>
              {t("{day} · {slot} · actuellement « {name} »", { day: f.dayName(meal.day), slot: f.slot(meal.slot), name: f.recipeName(current) })}
            </DialogDescription>
          )}
        </DialogHeader>

        {state.status === "loading" && (
          <div className="space-y-3" aria-busy="true" aria-label={t("Recherche des alternatives")}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        )}

        {state.status === "error" && (
          <Alert variant="destructive" className="rounded-xl">
            <AlertCircle />
            <AlertDescription className="flex items-center justify-between gap-3">
              {t(state.message)}
              <Button size="sm" variant="outline" onClick={() => setAttempt((a) => a + 1)}>
                {t("Réessayer")}
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {state.status === "ready" && state.options.length === 0 && (
          <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
            {t("Aucune autre recette ne correspond à tes critères pour ce créneau. Assouplis ton profil (temps, équipement) pour plus de choix.")}
          </p>
        )}

        {state.status === "ready" && state.options.length > 0 && meal && (
          <ul className="space-y-3">
            {state.options.map((o) => {
              const recipe = getRecipe(o.recipeId);
              const { label, icon: Icon } = REASONS[o.reason];
              return (
                <li key={o.recipeId}>
                  <button
                    type="button"
                    onClick={async () => {
                      await onApply(meal.index, o.recipeId);
                      toast.success(t("Remplacé par « {name} »", { name: f.recipeName(recipe) }), {
                        description: t("Panier {delta} · budget recalculé", { delta: f.euroDelta(o.shoppingDelta) }),
                      });
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl p-3 text-left ring-[1.5px] ring-ink transition hover:bg-brand-50 hover:ring-brand-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <RecipeVisual recipe={recipe} size="sm" className="size-14 shrink-0 text-3xl" />
                    <div className="min-w-0 flex-1">
                      <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
                        <Icon className="size-3" />
                        {t(label)}
                      </span>
                      <p className="mt-1 font-medium leading-snug">{f.recipeName(recipe)}</p>
                      <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3" />
                          {f.minutes(o.prepMinutes)}
                        </span>
                        <span>{t("{count} ingrédients", { count: o.ingredientCount })}</span>
                        <span>{t("{amount} / portion", { amount: f.euro(o.costPerPortion) })}</span>
                      </p>
                    </div>
                    <span
                      className={cn(
                        "tabular shrink-0 rounded-lg px-2 py-1 text-xs font-semibold",
                        o.shoppingDelta < -0.005 ? "bg-secondary text-success" : o.shoppingDelta > 0.005 ? "bg-warning-soft text-warning" : "bg-muted",
                      )}
                      title={t("Impact sur le panier de la semaine")}
                    >
                      {f.euroDelta(o.shoppingDelta)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="text-xs text-muted-foreground">
          {t("L'impact sur le panier tient compte des produits déjà achetés pour tes autres repas.")}
        </p>
      </DialogContent>
    </Dialog>
  );
}
