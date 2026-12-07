"use client";

import { Check, Minus, Plus, Search, Users, X } from "lucide-react";
import { useId, useMemo, useState, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { ALLERGEN_LABELS, DIET_LABELS, EQUIPMENT_LABELS, getRecipe, INGREDIENTS, STORES } from "@/lib/catalog";
import { householdServings } from "@/lib/domain/household";
import { BUDGET_PRESETS, PREP_TIME_PRESETS } from "@/lib/domain/schemas";
import type { Allergen, Diet, Equipment, GeneratorInput, MealSlot, MealTemperature } from "@/lib/domain/types";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { cn } from "@/lib/utils";
import { HouseholdEditor } from "./household-editor";
import { StockEditor } from "./stock-editor";

export type PreferencesSection =
  | "budget"
  | "people"
  | "slots"
  | "stock"
  | "equipment"
  | "temperature"
  | "time"
  | "diet"
  | "allergens"
  | "excluded"
  | "dislikes"
  | "pantry"
  | "stores";

export const ALL_SECTIONS: PreferencesSection[] = [
  "budget",
  "people",
  "slots",
  "stock",
  "equipment",
  "temperature",
  "time",
  "diet",
  "allergens",
  "excluded",
  "dislikes",
  "pantry",
  "stores",
];

type Props = {
  value: GeneratorInput;
  onChange: (value: GeneratorInput) => void;
  sections?: PreferencesSection[];
};

/** Bouton-pastille sélectionnable (accessible : aria-pressed). */
export function Chip({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-4 text-sm font-medium transition-all active:scale-[0.98]",
        selected
          ? "border-ink bg-primary text-primary-foreground shadow-hard-sm"
          : "border-ink/25 bg-card text-foreground hover:border-ink hover:bg-secondary",
        className,
      )}
    >
      {selected && <Check className="size-3.5" />}
      {children}
    </button>
  );
}

function Field({ title, hint, children, id }: { title: string; hint?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <fieldset className="space-y-3" aria-describedby={hint && id ? `${id}-hint` : undefined}>
      <legend className="text-base font-semibold">{title}</legend>
      {hint && (
        <p id={id ? `${id}-hint` : undefined} className="-mt-1 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {children}
    </fieldset>
  );
}

const TEMPERATURE_OPTIONS: { id: MealTemperature; label: string; hint: string }[] = [
  { id: "chaud", label: "🔥 Plats chauds", hint: "Des plats chauds midi et soir : idéal en hiver." },
  {
    id: "froid-midi",
    label: "🥪 Froid le midi, chaud le soir",
    hint: "Salades, wraps et sandwichs à emporter le midi (sans micro-ondes sur place), un plat chaud le soir.",
  },
  { id: "froid", label: "🥗 Plats froids", hint: "Surtout des salades, wraps et sandwichs : idéal quand il fait chaud." },
  { id: "indifferent", label: "Peu importe", hint: "Chaud ou froid, on choisit ce qui est le plus économique." },
];

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

const PANTRY_CANDIDATES = INGREDIENTS.filter((i) => i.storage === "placard").sort((a, b) =>
  Number(Boolean(b.pantry)) - Number(Boolean(a.pantry)) || a.name.localeCompare(b.name, "fr"),
);

const EXCLUDABLE = INGREDIENTS.filter((i) => !i.pantry).sort((a, b) => a.name.localeCompare(b.name, "fr"));

export function PreferencesForm({ value, onChange, sections = ALL_SECTIONS }: Props) {
  const id = useId();
  const set = <K extends keyof GeneratorInput>(key: K, v: GeneratorInput[K]) => onChange({ ...value, [key]: v });
  const show = (s: PreferencesSection) => sections.includes(s);
  const isCustomBudget = !(BUDGET_PRESETS as readonly number[]).includes(value.budget);
  const [customOpen, setCustomOpen] = useState(isCustomBudget);
  const [search, setSearch] = useState("");
  const t = useT();
  const f = useFmt();

  const filteredExcludable = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = [...EXCLUDABLE].sort((a, b) => f.ingredientName(a.id).localeCompare(f.ingredientName(b.id), f.locale));
    return q ? list.filter((i) => f.ingredientName(i.id).toLowerCase().includes(q)) : list;
  }, [search, f]);

  return (
    <div className="space-y-9">
      {show("budget") && (
        <Field title={t("Budget pour la semaine")} hint={t("Le montant que tu veux dépenser en courses pour 7 jours.")} id={`${id}-budget`}>
          <div className="flex flex-wrap gap-2">
            {BUDGET_PRESETS.map((b) => (
              <Chip
                key={b}
                selected={!customOpen && value.budget === b}
                onClick={() => {
                  setCustomOpen(false);
                  set("budget", b);
                }}
                className="tabular"
              >
                {f.euroRound(b)}
              </Chip>
            ))}
            <Chip selected={customOpen} onClick={() => setCustomOpen(true)}>
              {t("Personnalisé")}
            </Chip>
          </div>
          {customOpen && (
            <div className="flex max-w-xs items-center gap-2">
              <label htmlFor={`${id}-custom-budget`} className="sr-only">
                {t("Budget personnalisé en euros")}
              </label>
              <Input
                id={`${id}-custom-budget`}
                type="number"
                inputMode="decimal"
                min={5}
                max={500}
                step={1}
                value={Number.isFinite(value.budget) ? value.budget : ""}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  set("budget", Number.isFinite(n) ? Math.min(500, Math.max(0, n)) : 0);
                }}
                className="tabular"
              />
              <span className="text-sm text-muted-foreground">{t("€ / semaine")}</span>
            </div>
          )}
          {value.budget < 5 && <p className="text-sm text-destructive">{t("Indique un budget d'au moins 5 €.")}</p>}
        </Field>
      )}

      {show("people") && value.members?.length ? (
        <Field
          title={t("Ton foyer")}
          hint={t("Les portions s'adaptent à l'âge de chacun.")}
        >
          <HouseholdEditor
            value={value.members}
            onChange={(members) => onChange({ ...value, members, people: householdServings(members) })}
          />
          <button
            type="button"
            onClick={() => onChange({ ...value, members: undefined })}
            className="text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            {t("Revenir à un simple nombre de personnes")}
          </button>
        </Field>
      ) : show("people") && (
        <Field title={t("Nombre de personnes")}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={t("Retirer une personne")}
              disabled={value.people <= 1}
              onClick={() => set("people", Math.max(1, value.people - 1))}
              className="flex size-11 items-center justify-center rounded-full border bg-card disabled:opacity-40"
            >
              <Minus className="size-4" />
            </button>
            <output className="tabular w-10 text-center text-2xl font-semibold" aria-live="polite">
              {value.people}
            </output>
            <button
              type="button"
              aria-label={t("Ajouter une personne")}
              disabled={value.people >= 8}
              onClick={() => set("people", Math.min(8, value.people + 1))}
              className="flex size-11 items-center justify-center rounded-full border bg-card disabled:opacity-40"
            >
              <Plus className="size-4" />
            </button>
            <span className="text-sm text-muted-foreground">{value.people > 1 ? t("personnes") : t("personne")}</span>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({ ...value, members: Array.from({ length: value.people }, () => ({ kind: "adulte" as const, allergens: [] })) })
            }
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-500 hover:underline"
          >
            <Users className="size-4" aria-hidden="true" />
            {t("Mode famille : détailler (enfants, allergies de chacun)")}
          </button>
        </Field>
      )}

      {show("slots") && (
        <Field title={t("Repas à planifier chaque jour")} hint={t("{count} repas par jour", { count: value.slots.length })}>
          <div className="flex flex-wrap gap-2">
            {(["petit-dejeuner", "dejeuner", "diner"] as MealSlot[]).map((s) => (
              <Chip key={s} selected={value.slots.includes(s)} onClick={() => set("slots", toggle(value.slots, s))}>
                {f.slot(s)}
              </Chip>
            ))}
          </div>
          {value.slots.length === 0 && <p className="text-sm text-destructive">{t("Choisis au moins un repas.")}</p>}
          {value.slots.includes("dejeuner") && value.slots.includes("diner") && (
            <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl bg-muted/50 p-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-4 accent-[var(--brand-500)]"
                checked={Boolean(value.leftovers)}
                onChange={(e) => set("leftovers", e.target.checked)}
              />
              <span>
                <span className="block font-medium">{t("Restes du lendemain")}</span>
                <span className="text-muted-foreground">
                  {t("Le dîner est cuisiné en double : la moitié fait ton déjeuner du lendemain. Tu cuisines une seule fois par jour.")}
                </span>
              </span>
            </label>
          )}
        </Field>
      )}

      {show("stock") && (
        <Field
          title={t("Ce que tu as déjà (frigo, placard, congélateur)")}
          hint={
            (value.stock?.length ?? 0) > 0
              ? t("{count} produit(s) : le menu les utilisera en priorité, et seule la quantité manquante ira dans ta liste de courses.", { count: value.stock!.length })
              : t("Facultatif. Indique ce qui traîne chez toi : le menu sera construit pour l'utiliser en priorité (moins de courses, moins de gaspillage).")
          }
        >
          <StockEditor value={value.stock ?? []} onChange={(stock) => set("stock", stock)} />
        </Field>
      )}

      {show("equipment") && (
        <Field
          title={t("Équipement de cuisine")}
          hint={value.equipment.length === 0 ? t("Aucun équipement : uniquement des recettes sans cuisson.") : t("Sélectionne tout ce que tu as.")}
        >
          <div className="flex flex-wrap gap-2">
            {(Object.keys(EQUIPMENT_LABELS) as Equipment[]).map((e) => (
              <Chip key={e} selected={value.equipment.includes(e)} onClick={() => set("equipment", toggle(value.equipment, e))}>
                {f.equipment(e)}
              </Chip>
            ))}
            <Chip selected={value.equipment.length === 0} onClick={() => set("equipment", [])}>
              {t("Aucun équipement")}
            </Chip>
          </div>
        </Field>
      )}

      {show("temperature") && (
        <Field
          title={t("Plats chauds ou froids ?")}
          hint={t(TEMPERATURE_OPTIONS.find((o) => o.id === (value.temperature ?? "indifferent"))?.hint ?? "")}
        >
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("Plats chauds ou froids")}>
            {TEMPERATURE_OPTIONS.map((o) => (
              <Chip key={o.id} selected={(value.temperature ?? "indifferent") === o.id} onClick={() => set("temperature", o.id)}>
                {t(o.label)}
              </Chip>
            ))}
          </div>
        </Field>
      )}

      {show("time") && (
        <Field title={t("Temps maximum par repas")}>
          <div className="flex flex-wrap gap-2">
            {PREP_TIME_PRESETS.map((m) => (
              <Chip key={m} selected={value.maxPrepMinutes === m} onClick={() => set("maxPrepMinutes", m)} className="tabular">
                {m === 60 ? "1 h" : `${m} min`}
              </Chip>
            ))}
          </div>
        </Field>
      )}

      {show("diet") && (
        <Field title={t("Régime alimentaire")}>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("Régime alimentaire")}>
            {(Object.keys(DIET_LABELS) as Diet[]).map((d) => (
              <Chip key={d} selected={value.diet === d} onClick={() => set("diet", d)}>
                {f.diet(d)}
              </Chip>
            ))}
          </div>
        </Field>
      )}

      {show("allergens") && (
        <Field title={t("Allergies et intolérances")} hint={t("Facultatif. Sert uniquement à exclure des recettes ; tu peux le retirer à tout moment. Vérifie toujours les étiquettes.")}>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(ALLERGEN_LABELS) as Allergen[]).map((a) => (
              <Chip key={a} selected={value.allergens.includes(a)} onClick={() => set("allergens", toggle(value.allergens, a))}>
                {f.allergen(a)}
              </Chip>
            ))}
          </div>
        </Field>
      )}

      {show("excluded") && (
        <Field title={t("Aliments que tu n'aimes pas ou ne manges pas")} hint={t("{count} aliment(s) exclu(s)", { count: value.excludedIngredients.length })}>
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <label htmlFor={`${id}-search`} className="sr-only">
              {t("Rechercher un aliment")}
            </label>
            <Input
              id={`${id}-search`}
              placeholder={t("Rechercher un aliment…")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto pr-1">
            {filteredExcludable.map((i) => (
              <Chip
                key={i.id}
                selected={value.excludedIngredients.includes(i.id)}
                onClick={() => set("excludedIngredients", toggle(value.excludedIngredients, i.id))}
                className="min-h-9 px-3"
              >
                {f.ingredientName(i.id)}
              </Chip>
            ))}
            {filteredExcludable.length === 0 && <p className="text-sm text-muted-foreground">{t("Aucun aliment trouvé.")}</p>}
          </div>
        </Field>
      )}

      {show("dislikes") && (value.dislikedRecipes?.length ?? 0) > 0 && (
        <Field
          title={t("Plats que tu ne veux plus voir")}
          hint={t("Ajoutés avec le bouton « Je n'aime pas » du planning. Retire-les pour qu'ils puissent revenir.")}
        >
          <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto pr-1">
            {value.dislikedRecipes!.map((rid) => (
              <button
                key={rid}
                type="button"
                onClick={() => set("dislikedRecipes", value.dislikedRecipes!.filter((x) => x !== rid))}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border bg-card px-3 text-sm hover:bg-muted"
                aria-label={t("Ne plus refuser {name}", { name: f.recipeName(getRecipe(rid)) })}
              >
                {f.recipeName(getRecipe(rid))}
                <X className="size-3.5 text-muted-foreground" aria-hidden="true" />
              </button>
            ))}
          </div>
        </Field>
      )}

      {show("pantry") && (
        <Field
          title={t("Basiques toujours dans tes placards")}
          hint={t("Considérés comme toujours disponibles (sel, huile, épices…) : jamais ajoutés au panier.")}
        >
          <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto pr-1">
            {PANTRY_CANDIDATES.map((i) => (
              <Chip
                key={i.id}
                selected={value.pantry.includes(i.id)}
                onClick={() => set("pantry", toggle(value.pantry, i.id))}
                className="min-h-9 px-3"
              >
                {f.ingredientName(i.id)}
              </Chip>
            ))}
          </div>
        </Field>
      )}

      {show("stores") && (
        <Field
          title={t("Enseignes préférées")}
          hint={t("Enregistré pour la future intégration des prix par magasin. Pour l'instant, les prix affichés sont indicatifs.")}
        >
          <div className="flex flex-wrap gap-2">
            {STORES.map((s) => (
              <Chip key={s} selected={value.stores.includes(s)} onClick={() => set("stores", toggle(value.stores, s))} className="min-h-9 px-3">
                {s}
              </Chip>
            ))}
          </div>
        </Field>
      )}
    </div>
  );
}

export function preferencesErrors(value: GeneratorInput): string | null {
  if (!Number.isFinite(value.budget) || value.budget < 5) return "Indique un budget d'au moins 5 €.";
  if (value.budget > 500) return "Le budget maximum est de 500 €.";
  if (value.slots.length === 0) return "Choisis au moins un repas par jour.";
  return null;
}
