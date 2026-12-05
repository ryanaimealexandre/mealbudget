"use client";

import { Plus, Trash2, Users } from "lucide-react";
import { ALLERGEN_LABELS } from "@/lib/catalog";
import { householdPortions, householdServings, MEMBER_KINDS } from "@/lib/domain/household";
import type { Allergen, HouseholdMember, MemberKind } from "@/lib/domain/types";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { cn } from "@/lib/utils";

const KIND_LABEL: Record<MemberKind, string> = {
  adulte: "Adulte",
  ado: "Ado (12-17 ans)",
  enfant: "Enfant (6-11 ans)",
  petit: "Petit (3-5 ans)",
};

/** Mode famille : un bloc par membre du foyer (tranche d'âge + allergies). */
export function HouseholdEditor({ value, onChange }: { value: HouseholdMember[]; onChange: (members: HouseholdMember[]) => void }) {
  const t = useT();
  const f = useFmt();
  const update = (i: number, member: HouseholdMember) => onChange(value.map((m, j) => (j === i ? member : m)));
  const portions = householdPortions(value);
  const servings = householdServings(value);

  return (
    <div className="space-y-3">
      <ul className="space-y-3">
        {value.map((m, i) => (
          <li key={i} className="rounded-xl bg-muted/50 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-sm font-medium">{t("Membre {n}", { n: i + 1 })}</span>
              {value.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChange(value.filter((_, j) => j !== i))}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-destructive"
                  aria-label={t("Retirer le membre {n}", { n: i + 1 })}
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={t("Âge du membre {n}", { n: i + 1 })}>
              {MEMBER_KINDS.map((k) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={m.kind === k}
                  onClick={() => update(i, { ...m, kind: k })}
                  className={cn(
                    "min-h-9 rounded-full border px-3 text-sm transition",
                    m.kind === k ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-brand-50",
                  )}
                >
                  {t(KIND_LABEL[k])}
                </button>
              ))}
            </div>
            <details className="mt-2 text-sm">
              <summary className="cursor-pointer text-muted-foreground">
                {m.allergens.length > 0
                  ? t("Allergies : {list}", { list: m.allergens.map((a) => f.allergen(a)).join(", ") })
                  : t("Allergies (facultatif)")}
              </summary>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(Object.keys(ALLERGEN_LABELS) as Allergen[]).map((a) => {
                  const on = m.allergens.includes(a);
                  return (
                    <button
                      key={a}
                      type="button"
                      aria-pressed={on}
                      onClick={() => update(i, { ...m, allergens: on ? m.allergens.filter((x) => x !== a) : [...m.allergens, a] })}
                      className={cn(
                        "min-h-8 rounded-full border px-2.5 text-xs transition",
                        on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-brand-50",
                      )}
                    >
                      {f.allergen(a)}
                    </button>
                  );
                })}
              </div>
            </details>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        {value.length < 8 && (
          <button
            type="button"
            onClick={() => onChange([...value, { kind: "adulte", allergens: [] }])}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-dashed px-4 text-sm hover:bg-brand-50"
          >
            <Plus className="size-4" />
            {t("Ajouter un membre")}
          </button>
        )}
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Users className="size-4" aria-hidden="true" />
          {t("≈ {portions} portions adultes : on cuisine pour {servings}.", {
            portions: f.number(portions),
            servings,
          })}
        </p>
      </div>
      <p className="text-xs text-muted-foreground">
        {t("Les allergies de chaque membre s'appliquent à tout le menu. Vérifie toujours les étiquettes.")}
      </p>
    </div>
  );
}
