"use client";

import { ArrowRight, CheckCircle2, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Chip } from "@/components/planner/preferences-form";
import { Button } from "@/components/ui/button";
import { getRecipe } from "@/lib/catalog";
import { DEFAULT_INPUT } from "@/lib/domain/schemas";
import type { Equipment, GeneratorInput, MealSlot } from "@/lib/domain/types";
import { buildShoppingList, generatePlan } from "@/lib/engine";
import { DAY_NAMES, euro, SLOT_LABELS } from "@/lib/format";
import { useAppStore } from "@/lib/store/app-store";

const EQUIPMENTS: { label: string; value: Equipment[] }[] = [
  { label: "Plaques + micro-ondes", value: ["plaques", "micro-ondes"] },
  { label: "Micro-ondes seul", value: ["micro-ondes"] },
  { label: "Tout équipé", value: ["plaques", "four", "micro-ondes", "air-fryer"] },
];

const MEALS: { label: string; value: MealSlot[] }[] = [
  { label: "3 repas / jour", value: ["petit-dejeuner", "dejeuner", "diner"] },
  { label: "Midi + soir", value: ["dejeuner", "diner"] },
];

/**
 * Démo interactive du générateur sur la page d'accueil. Elle exécute le vrai
 * moteur dans le navigateur (sans appel serveur ni compte).
 */
export function HeroDemo() {
  const router = useRouter();
  const setProfile = useAppStore((s) => s.setProfile);
  const [budget, setBudget] = useState(25);
  const [eq, setEq] = useState(0);
  const [meals, setMeals] = useState(0);

  const input: GeneratorInput = useMemo(
    () => ({ ...DEFAULT_INPUT, budget, equipment: EQUIPMENTS[eq].value, slots: MEALS[meals].value }),
    [budget, eq, meals],
  );
  const result = useMemo(() => generatePlan(input, { seed: 42, restarts: 6, iterations: 30 }), [input]);
  const items = result.ok ? buildShoppingList(result.meals, input).items.length : 0;

  return (
    <div className="rounded-3xl bg-card p-4 shadow-[0_20px_60px_-25px_rgba(16,36,27,0.35)] ring-1 ring-border sm:p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Essaie le générateur</p>
        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground">En direct</span>
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap gap-2" aria-label="Budget">
          {[15, 20, 25, 30].map((b) => (
            <Chip key={b} selected={budget === b} onClick={() => setBudget(b)} className="min-h-9 px-3 tabular">
              {b} €
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Repas">
          {MEALS.map((m, i) => (
            <Chip key={m.label} selected={meals === i} onClick={() => setMeals(i)} className="min-h-9 px-3">
              {m.label}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Équipement">
          {EQUIPMENTS.map((e, i) => (
            <Chip key={e.label} selected={eq === i} onClick={() => setEq(i)} className="min-h-9 px-3">
              {e.label}
            </Chip>
          ))}
        </div>
      </div>

      {result.ok ? (
        <div className="mt-5 space-y-3" aria-live="polite">
          <div className="flex items-end justify-between rounded-2xl bg-muted/70 p-4">
            <div>
              <p className="text-xs text-muted-foreground">Panier estimé · {result.meals.length} repas</p>
              <p className="tabular text-3xl font-semibold">{euro(result.summary.shoppingTotal)}</p>
            </div>
            {result.summary.overBudget ? (
              <p className="flex items-center gap-1 text-xs font-medium text-warning">
                <TriangleAlert className="size-4" />
                Budget trop juste
              </p>
            ) : (
              <p className="flex items-center gap-1 text-xs font-medium text-success">
                <CheckCircle2 className="size-4" />
                Dans ton budget
              </p>
            )}
          </div>
          <ul className="space-y-1.5 text-sm">
            {result.meals
              .filter((m) => m.day < 2)
              .map((m) => {
                const r = getRecipe(m.recipeId);
                return (
                  <li key={`${m.day}-${m.slot}`} className="flex items-center gap-2">
                    <span aria-hidden="true">{r.emoji}</span>
                    <span className="w-28 shrink-0 text-xs text-muted-foreground">
                      {DAY_NAMES[m.day].slice(0, 3)}. · {SLOT_LABELS[m.slot]}
                    </span>
                    <span className="truncate">{r.name}</span>
                  </li>
                );
              })}
          </ul>
          <p className="text-xs text-muted-foreground">+ 5 autres jours et une liste de {items} produits. Prix indicatifs.</p>
        </div>
      ) : (
        <p className="mt-5 rounded-xl bg-muted p-4 text-sm">{result.error}</p>
      )}

      <Button
        size="lg"
        className="mt-5 w-full"
        onClick={() => {
          setProfile({ ...useAppStore.getState().profile, budget, equipment: input.equipment, slots: input.slots });
          router.push("/generateur");
        }}
      >
        Personnaliser ce menu
        <ArrowRight />
      </Button>
    </div>
  );
}
