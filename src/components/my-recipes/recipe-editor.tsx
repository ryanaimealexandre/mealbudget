"use client";

import { Minus, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { RecipeVisual } from "@/components/recipe/recipe-visual";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EQUIPMENT_LABELS, getIngredient, INGREDIENTS, newCustomRecipeId, recipeFacts } from "@/lib/catalog";
import { customRecipeSchema } from "@/lib/domain/schemas";
import type { Equipment, Ingredient, Recipe, RecipeKind } from "@/lib/domain/types";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { cn } from "@/lib/utils";

const EMOJIS = ["🍝", "🍲", "🥘", "🍛", "🥗", "🌮", "🍔", "🥪", "🍕", "🍳", "🥞", "🥣", "🍜", "🍚", "🥧", "🍰"];
const EQUIPMENT = Object.keys(EQUIPMENT_LABELS) as Equipment[];
const SORTED = [...INGREDIENTS].sort((a, b) => a.name.localeCompare(b.name, "fr"));

/** Recherche tolérante : sans accents, « œ » = « oe ». */
function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/** Quantité proposée à l'ajout, par portion. */
function defaultQtyPerPortion(ing: Ingredient): number {
  if (ing.unit === "pc") return 1;
  if (ing.pantry) return 10;
  return 100;
}

/** Teinte stable tirée du nom (sert à la couleur de la vignette). */
function hueOf(name: string): number {
  let h = 0;
  for (const c of name) h = (h * 31 + (c.codePointAt(0) ?? 0)) % 360;
  return h;
}

type Line = { id: string; qty: number; optional: boolean };

/**
 * Éditeur « Mes recettes » : ingrédients du catalogue (pour N portions), étapes,
 * temps et équipement. Coût, calories, allergènes et régimes sont calculés en direct.
 */
export function RecipeEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Recipe;
  onSave: (recipe: Recipe) => void;
  onCancel: () => void;
}) {
  const t = useT();
  const f = useFmt();
  const [portions, setPortions] = useState(2);
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [kind, setKind] = useState<RecipeKind>(initial?.kind ?? "plat");
  const [emoji, setEmoji] = useState(initial?.emoji ?? EMOJIS[0]);
  const [prepMinutes, setPrepMinutes] = useState(initial?.prepMinutes ?? 20);
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(initial?.difficulty ?? 1);
  const [equipment, setEquipment] = useState<Equipment[]>(initial?.equipment ?? ["plaques"]);
  const [lines, setLines] = useState<Line[]>(
    initial?.ingredients.map((ri) => ({ id: ri.id, qty: ri.qty * 2, optional: Boolean(ri.optional) })) ?? [],
  );
  const [stepsText, setStepsText] = useState(initial?.steps.join("\n") ?? "");
  const [tips, setTips] = useState(initial?.tips ?? "");
  const [mealPrep, setMealPrep] = useState(Boolean(initial?.mealPrep));
  const [cold, setCold] = useState(Boolean(initial?.cold));
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  const changePortions = (next: number) => {
    const n = Math.min(8, Math.max(1, next));
    // Les quantités suivent le nombre de portions (on garde la même recette).
    setLines((ls) => ls.map((l) => ({ ...l, qty: Math.round(((l.qty / portions) * n) * 10) / 10 })));
    setPortions(n);
  };

  const draft: Recipe = useMemo(() => {
    const id = initial?.id ?? "perso-draft00000";
    return {
      id,
      slug: id,
      name: name.trim(),
      description: description.trim(),
      kind,
      emoji,
      hue: hueOf(name),
      prepMinutes,
      difficulty,
      equipment,
      ingredients: lines
        .filter((l) => l.qty > 0)
        .map((l) => ({ id: l.id, qty: Math.round((l.qty / portions) * 100) / 100, ...(l.optional ? { optional: true } : {}) })),
      steps: stepsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      ...(mealPrep ? { mealPrep: true } : {}),
      ...(cold ? { cold: true } : {}),
      ...(tips.trim() ? { tips: tips.trim() } : {}),
      custom: true,
    };
  }, [initial?.id, name, description, kind, emoji, prepMinutes, difficulty, equipment, lines, portions, stepsText, mealPrep, cold, tips]);

  const facts = useMemo(() => (draft.ingredients.length ? recipeFacts(draft) : null), [draft]);

  const used = useMemo(() => new Set(lines.map((l) => l.id)), [lines]);
  const suggestions = useMemo(() => {
    const q = normalize(search.trim());
    if (!q) return [];
    return SORTED.filter(
      (i) => !used.has(i.id) && (normalize(i.name).includes(q) || normalize(f.ingredientName(i.id)).includes(q)),
    ).slice(0, 12);
  }, [search, used, f]);

  const addIngredient = (ing: Ingredient) => {
    setLines((ls) => [...ls, { id: ing.id, qty: defaultQtyPerPortion(ing) * portions, optional: false }]);
    setSearch("");
  };

  const save = () => {
    const recipe = { ...draft, id: initial?.id ?? newCustomRecipeId() };
    recipe.slug = recipe.id;
    const parsed = customRecipeSchema.safeParse(recipe);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t("Vérifie les champs de la recette."));
      return;
    }
    setError(null);
    onSave(parsed.data as Recipe);
  };

  const field = "space-y-1.5";
  const label = "text-sm font-medium";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <section className="space-y-4 rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
          <div className={field}>
            <label htmlFor="r-name" className={label}>{t("Nom de la recette")}</label>
            <Input id="r-name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder={t("Ex. Pâtes au thon de mamie")} />
          </div>
          <div className={field}>
            <label htmlFor="r-desc" className={label}>{t("Description courte (facultatif)")}</label>
            <Input id="r-desc" value={description} maxLength={160} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <fieldset className={field}>
              <legend className={label}>{t("Type de repas")}</legend>
              <div className="flex gap-2">
                {(["plat", "petit-dejeuner"] as const).map((k) => (
                  <Chip key={k} active={kind === k} onClick={() => setKind(k)}>
                    {k === "plat" ? t("Plat (midi / soir)") : t("Petit-déjeuner")}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <fieldset className={field}>
              <legend className={label}>{t("Difficulté")}</legend>
              <div className="flex gap-2">
                {([1, 2, 3] as const).map((d) => (
                  <Chip key={d} active={difficulty === d} onClick={() => setDifficulty(d)}>
                    {d === 1 ? t("Facile") : d === 2 ? t("Moyen") : t("Élaboré")}
                  </Chip>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className={field}>
              <label htmlFor="r-time" className={label}>{t("Temps total (minutes)")}</label>
              <Input
                id="r-time"
                type="number"
                inputMode="numeric"
                min={1}
                max={240}
                value={prepMinutes}
                onChange={(e) => setPrepMinutes(Math.min(240, Math.max(1, Math.round(Number(e.target.value) || 1))))}
              />
            </div>
            <fieldset className={field}>
              <legend className={label}>{t("Équipement (au moins un parmi)")}</legend>
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT.map((e) => (
                  <Chip
                    key={e}
                    active={equipment.includes(e)}
                    onClick={() => setEquipment((cur) => (cur.includes(e) ? cur.filter((x) => x !== e) : [...cur, e]))}
                  >
                    {f.equipment(e)}
                  </Chip>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{t("Rien de coché : recette sans cuisson.")}</p>
            </fieldset>
          </div>
          <fieldset className={field}>
            <legend className={label}>{t("Pictogramme")}</legend>
            <div className="flex flex-wrap gap-1.5">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  aria-pressed={emoji === e}
                  aria-label={e}
                  className={cn(
                    "flex size-10 items-center justify-center rounded-xl text-xl ring-[1.5px] ring-transparent hover:bg-muted",
                    emoji === e && "bg-secondary ring-ink",
                  )}
                >
                  {e}
                </button>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="space-y-4 rounded-2xl bg-card p-5 ring-[1.5px] ring-ink" aria-labelledby="r-ings">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="r-ings" className="text-lg font-semibold">{t("Ingrédients")}</h2>
            <div className="flex items-center gap-2 rounded-full border p-1" role="group" aria-label={t("Nombre de portions")}>
              <button type="button" onClick={() => changePortions(portions - 1)} disabled={portions <= 1} className="flex size-8 items-center justify-center rounded-full hover:bg-muted disabled:opacity-40" aria-label={t("Retirer une portion")}>
                <Minus className="size-3.5" />
              </button>
              <span className="tabular min-w-24 text-center text-sm">{t("pour {count} portion(s)", { count: portions })}</span>
              <button type="button" onClick={() => changePortions(portions + 1)} disabled={portions >= 8} className="flex size-8 items-center justify-center rounded-full hover:bg-muted disabled:opacity-40" aria-label={t("Ajouter une portion")}>
                <Plus className="size-3.5" />
              </button>
            </div>
          </div>

          {lines.length > 0 && (
            <ul className="divide-y rounded-2xl border-[1.5px] border-ink">
              {lines.map((l) => {
                const ing = getIngredient(l.id);
                return (
                  <li key={l.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
                    <span className="min-w-[9rem] flex-1 text-sm font-medium">{f.ingredientName(ing.id)}</span>
                    <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={l.optional}
                        onChange={(e) => setLines((ls) => ls.map((x) => (x.id === l.id ? { ...x, optional: e.target.checked } : x)))}
                      />
                      {t("facultatif")}
                    </label>
                    <span className="flex items-center gap-1">
                      <Input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step={ing.unit === "pc" ? 1 : 10}
                        value={l.qty}
                        aria-label={t("Quantité de {name}", { name: f.ingredientName(ing.id) })}
                        onChange={(e) => {
                          const qty = Math.max(0, Number(e.target.value) || 0);
                          setLines((ls) => ls.map((x) => (x.id === l.id ? { ...x, qty } : x)));
                        }}
                        className="h-8 w-20 text-right"
                      />
                      <span className="w-12 text-xs text-muted-foreground">{ing.unit === "pc" ? t("pièce(s)") : ing.unit}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))}
                      className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
                      aria-label={t("Retirer {name}", { name: f.ingredientName(ing.id) })}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="space-y-2">
            <label htmlFor="r-search" className="sr-only">{t("Ajouter un ingrédient")}</label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="r-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("Ajouter un ingrédient (ex. pâtes, thon, crème)")}
                className="pl-9"
                autoComplete="off"
              />
            </div>
            {search.trim() && (
              <div className="flex flex-wrap gap-2">
                {suggestions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    {t("Aucun ingrédient trouvé. Seuls les produits du catalogue sont proposés, pour que le prix soit calculé.")}
                  </p>
                ) : (
                  suggestions.map((ing) => (
                    <button
                      key={ing.id}
                      type="button"
                      onClick={() => addIngredient(ing)}
                      className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-ink bg-card px-3 py-1 text-sm hover:bg-secondary"
                    >
                      <Plus className="size-3.5" aria-hidden="true" />
                      {f.ingredientName(ing.id)}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
          <div className={field}>
            <label htmlFor="r-steps" className={label}>{t("Étapes (une par ligne)")}</label>
            <Textarea
              id="r-steps"
              rows={6}
              value={stepsText}
              onChange={(e) => setStepsText(e.target.value)}
              placeholder={t("Faire cuire les pâtes.\nMélanger le thon et la crème.\nServir bien chaud.")}
            />
          </div>
          <div className={field}>
            <label htmlFor="r-tips" className={label}>{t("Astuce (facultatif)")}</label>
            <Input id="r-tips" value={tips} maxLength={300} onChange={(e) => setTips(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={mealPrep} onChange={(e) => setMealPrep(e.target.checked)} />
              {t("Se garde 2-3 jours au frais")}
            </label>
            {kind === "plat" && (
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={cold} onChange={(e) => setCold(e.target.checked)} />
                {t("Se mange froid")}
              </label>
            )}
          </div>
        </section>
      </div>

      <aside className="h-fit space-y-4 rounded-2xl bg-card p-5 ring-[1.5px] ring-ink lg:sticky lg:top-6" aria-live="polite">
        <div className="flex items-center gap-3">
          <RecipeVisual recipe={{ emoji, hue: hueOf(name), name: name || t("Ma recette") }} size="sm" className="size-14 shrink-0" />
          <p className="font-semibold leading-snug">{name.trim() || t("Ma recette")}</p>
        </div>
        {facts ? (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-muted-foreground">{t("Prix par portion")}</dt>
              <dd className="tabular text-lg font-bold">{f.euro(facts.costPerPortion)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t("Calories / portion")}</dt>
              <dd className="tabular text-lg font-bold">{facts.kcalPerPortion} kcal</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-muted-foreground">{t("Allergènes")}</dt>
              <dd>{facts.allergens.length ? facts.allergens.map((a) => f.allergen(a)).join(", ") : t("Aucun allergène majeur")}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-muted-foreground">{t("Compatible")}</dt>
              <dd>{facts.diets.map((d) => f.diet(d)).join(" · ")}</dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">{t("Ajoute des ingrédients : le prix, les calories et les allergènes se calculent tout seuls.")}</p>
        )}
        {error && <p role="alert" className="text-sm font-medium text-destructive">{t(error)}</p>}
        <div className="flex flex-wrap gap-2">
          <Button onClick={save}>{initial ? t("Enregistrer") : t("Créer la recette")}</Button>
          <Button variant="outline" onClick={onCancel}>{t("Annuler")}</Button>
        </div>
        <p className="text-xs text-muted-foreground">{t("Ta recette reste privée. Le générateur pourra la placer dans tes menus.")}</p>
      </aside>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border-[1.5px] border-ink px-3 py-1 text-sm",
        active ? "bg-ink text-background" : "bg-card hover:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}
