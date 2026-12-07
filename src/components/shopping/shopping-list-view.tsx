"use client";

import { Check, ClipboardCopy, House, Minus, Pencil, Plus, Printer, RotateCcw, ShoppingBasket, Trash2, Undo2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORY_ORDER, getIngredient, getRecipe } from "@/lib/catalog";
import { buildShoppingList, EMPTY_SHOPPING_STATE, shoppingTotals, type ShoppingItem } from "@/lib/engine";
import { PRICE_DISCLAIMER } from "@/lib/site";
import { useAppStore, useCurrentPlan, useHydrated } from "@/lib/store/app-store";
import { useAccount } from "@/lib/account/account-provider";
import { useUpdateProfile } from "@/lib/actions/use-update-profile";
import { pushPreferences, pushShoppingChange } from "@/lib/sync/cloud";
import { ShareListButton, useSharedList } from "@/components/shopping/share-list";
import { SpentInput } from "@/components/spending/spent-input";
import { cn } from "@/lib/utils";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";

export function ShoppingListView() {
  const hydrated = useHydrated();
  const plan = useCurrentPlan();
  const t = useT();
  if (!hydrated) {
    return (
      <div className="container-page space-y-3 py-6">
        <Skeleton className="h-9 w-60" />
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }
  if (!plan) {
    return (
      <div className="container-page py-10">
        <EmptyState
          title={t("Ta liste de courses est vide")}
          description={t("Elle se remplit automatiquement dès que tu génères ton menu de la semaine.")}
          icon={<ShoppingBasket className="size-6" />}
        />
      </div>
    );
  }
  return <ShoppingContent />;
}

function ShoppingContent() {
  const plan = useCurrentPlan()!;
  const overrides = useAppStore((s) => s.priceOverrides);
  const state = useAppStore((s) => s.shopping[plan.id] ?? EMPTY_SHOPPING_STATE);
  const actions = useAppStore.getState();
  const { user } = useAccount();
  const t = useT();
  const f = useFmt();
  const updateProfile = useUpdateProfile();
  const pantry = useAppStore((s) => s.profile.pantry);

  /** « Toujours chez moi » : l'ingrédient rejoint les basiques du placard et quitte la liste. */
  const alwaysHave = (id: string) => {
    const name = f.ingredientName(id);
    updateProfile((p) => ({ ...p, pantry: [...new Set([...p.pantry, id])] }));
    act(() => actions.removeItem(plan.id, id));
    toast(t("{name} ne sera plus ajouté à tes listes : il est rangé dans tes basiques de placard.", { name }), {
      duration: 6000,
      action: {
        label: t("Annuler"),
        onClick: () => {
          updateProfile((p) => ({ ...p, pantry: p.pantry.filter((x) => x !== id) }));
          act(() => actions.restoreItem(plan.id, id));
        },
      },
    });
  };

  const list = useMemo(() => buildShoppingList(plan.meals, plan.input, overrides), [plan.meals, plan.input, overrides]);
  const totals = shoppingTotals(list, state);

  const shared = useSharedList(plan);
  const current = () => useAppStore.getState().shopping[plan.id] ?? EMPTY_SHOPPING_STATE;
  const act = (fn: () => void) => {
    const prev = current();
    fn();
    pushShoppingChange(plan.remoteId, prev, current());
  };

  const active = list.items.filter((i) => !state.removed[i.ingredientId]);
  const removed = list.items.filter((i) => state.removed[i.ingredientId]);
  const groups = CATEGORY_ORDER.map((c) => ({ category: c, items: active.filter((i) => i.category === c) })).filter(
    (g) => g.items.length > 0,
  );
  const over = totals.total > plan.input.budget + 0.005;

  const copyList = async () => {
    const text = groups
      .map(
        (g) =>
          `${f.category(g.category)}\n` +
          g.items
            .map((i) => {
              const packs = state.packs[i.ingredientId] ?? i.packs;
              return `${state.checked[i.ingredientId] ? "☑" : "☐"} ${f.ingredientName(i.ingredientId)} — ${packs} × ${f.packLabel(i.ingredientId)}`;
            })
            .join("\n"),
      )
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(`${t("Liste de courses MealBudget (≈ {total})", { total: f.euro(totals.total) })}\n\n${text}`);
      toast.success(t("Liste copiée dans le presse-papiers"));
    } catch {
      toast.error(t("Impossible de copier la liste sur cet appareil."));
    }
  };

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title={t("Liste de courses")}
        description={t("{count} produits · regroupés par rayon", { count: totals.count })}
        actions={
          <>
            <ShareListButton plan={plan} shared={shared} />
            <Button variant="outline" onClick={copyList}>
              <ClipboardCopy />
              {t("Copier")}
            </Button>
            <Button variant="outline" onClick={() => window.print()} className="hidden sm:inline-flex">
              <Printer />
              {t("Imprimer")}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                act(() => actions.resetShopping(plan.id));
                toast(t("Liste réinitialisée"));
              }}
            >
              <RotateCcw />
              {t("Réinitialiser")}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g.category} aria-labelledby={`cat-${g.category}`}>
              <h2 id={`cat-${g.category}`} className="mb-2 font-sans text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                {f.category(g.category)}
              </h2>
              <ul className="divide-y divide-border overflow-hidden rounded-3xl bg-card ring-[1.5px] ring-ink">
                {g.items.map((item) => (
                  <ShoppingRow
                    key={item.ingredientId}
                    item={item}
                    checked={Boolean(state.checked[item.ingredientId])}
                    packs={state.packs[item.ingredientId] ?? item.packs}
                    onToggle={() => act(() => actions.toggleChecked(plan.id, item.ingredientId))}
                    onPacks={(n) => act(() => actions.setPacks(plan.id, item.ingredientId, n))}
                    onRemove={() => {
                      act(() => actions.removeItem(plan.id, item.ingredientId));
                      toast(t("{name} retiré de la liste", { name: f.ingredientName(item.ingredientId) }), {
                        action: { label: t("Annuler"), onClick: () => act(() => actions.restoreItem(plan.id, item.ingredientId)) },
                      });
                    }}
                    onAlwaysHave={
                      getIngredient(item.ingredientId).storage === "placard" && !pantry.includes(item.ingredientId)
                        ? () => alwaysHave(item.ingredientId)
                        : undefined
                    }
                    onPrice={(price) => {
                      actions.setPriceOverride(item.ingredientId, price);
                      const s = useAppStore.getState();
                      if (user) void pushPreferences(s.profile, s.priceOverrides);
                    }}
                  />
                ))}
              </ul>
            </section>
          ))}

          {list.pantryChecks.length > 0 && (
            <section aria-labelledby="pantry-title" className="rounded-3xl border-2 border-dashed border-ink/40 p-4">
              <h2 id="pantry-title" className="text-sm font-semibold">
                {t("Déjà chez toi : à sortir des placards")}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("Tu as indiqué les avoir déjà en quantité suffisante : ils ne sont pas comptés dans le panier.")}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {list.pantryChecks.map((i) => (
                  <li key={i.ingredientId} className="rounded-full bg-leaf px-3 py-1 text-xs font-semibold text-ink">
                    {f.ingredientName(i.ingredientId)} · {f.qty(i.needed, getIngredient(i.ingredientId))}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {removed.length > 0 && (
            <section aria-labelledby="removed-title">
              <h2 id="removed-title" className="mb-2 text-sm font-semibold text-muted-foreground">
                {t("Retirés de la liste")}
              </h2>
              <ul className="flex flex-wrap gap-2">
                {removed.map((i) => (
                  <li key={i.ingredientId}>
                    <button
                      type="button"
                      onClick={() => act(() => actions.restoreItem(plan.id, i.ingredientId))}
                      className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-xs hover:bg-muted"
                    >
                      <Undo2 className="size-3" />
                      {f.ingredientName(i.ingredientId)}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="order-first space-y-4 xl:sticky xl:top-6 xl:order-none xl:self-start">
          <section className="rounded-[1.75rem] bg-ink p-5 text-paper shadow-hard-lg shadow-tomato">
            <h2 className="text-sm text-primary-foreground/70">{t("Total du panier")}</h2>
            <p className="tabular mt-1 font-heading text-3xl font-black">{f.euro(totals.total)}</p>
            <p className={cn("mt-1 text-sm", over ? "text-[#ffd8a8]" : "text-primary-foreground/75")}>
              {over
                ? t("Dépasse ton budget de {amount}", { amount: f.euro(totals.total - plan.input.budget) })
                : t("Budget : {amount}", { amount: f.euro(plan.input.budget) })}
            </p>
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-xs text-primary-foreground/75">
                <span>{t("{checked}/{count} achetés", { checked: totals.checkedCount, count: totals.count })}</span>
                <span className="tabular">{f.euro(totals.checkedTotal)}</span>
              </div>
              <Progress value={totals.progress * 100} className="h-3 bg-white/15 [&>[data-slot=progress-indicator]]:rounded-full [&>[data-slot=progress-indicator]]:bg-mustard" aria-label={t("Progression des courses")} />
            </div>
          </section>
          <SpentInput plan={plan} />
          <p className="text-xs text-muted-foreground">{t(PRICE_DISCLAIMER)}</p>
        </aside>
      </div>
    </div>
  );
}

function ShoppingRow({
  item,
  checked,
  packs,
  onToggle,
  onPacks,
  onRemove,
  onPrice,
  onAlwaysHave,
}: {
  item: ShoppingItem;
  checked: boolean;
  packs: number;
  onToggle: () => void;
  onPacks: (n: number) => void;
  onRemove: () => void;
  onPrice: (price: number | null) => void;
  /** Absent si l'ingrédient ne se garde pas au placard ou y est déjà. */
  onAlwaysHave?: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [priceDraft, setPriceDraft] = useState(String(item.packPrice));
  const ing = getIngredient(item.ingredientId);
  const t = useT();
  const f = useFmt();
  const name = f.ingredientName(item.ingredientId);
  const usedIn = item.usedIn.map((id) => f.recipeName(getRecipe(id)));
  const checkboxId = `chk-${item.ingredientId}`;

  return (
    <li className={cn("flex flex-col gap-3 p-3 transition-colors sm:flex-row sm:items-center", checked && "bg-leaf/40")}>
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Checkbox
          id={checkboxId}
          checked={checked}
          onCheckedChange={onToggle}
          className="mt-0.5 size-6 rounded-lg border-2 border-ink"
        />
        <label htmlFor={checkboxId} className="min-w-0 flex-1 cursor-pointer">
          <span className={cn("block font-semibold", checked && "text-muted-foreground line-through")}>{name}</span>
          <span className="block text-xs text-muted-foreground">
            {t("Il te faut {qty}", { qty: f.qty(item.needed, ing) })} · {f.packLabel(item.ingredientId)}
          </span>
          {item.owned > 0 && item.owned !== Infinity && (
            <span className="block text-xs font-medium text-brand-500">
              {t("Tu en as déjà {owned} : il reste {left} à acheter", { owned: f.qty(item.owned, ing), left: f.qty(item.needed - item.owned, ing) })}
            </span>
          )}
          <span className="block truncate text-xs text-muted-foreground/80" title={usedIn.join(", ")}>
            {t("Pour : {recipes}", { recipes: usedIn.join(", ") })}
          </span>
        </label>
      </div>

      <div className="flex items-center justify-between gap-3 pl-8 sm:pl-0">
        <div className="flex items-center rounded-full border-[1.5px] border-ink bg-card" role="group" aria-label={t("Quantité de {name}", { name })}>
          <button
            type="button"
            className="flex size-8 items-center justify-center rounded-full hover:bg-muted disabled:opacity-40"
            onClick={() => onPacks(packs - 1)}
            disabled={packs <= 0}
            aria-label={t("Diminuer")}
          >
            <Minus className="size-3.5" />
          </button>
          <span className="tabular w-6 text-center text-sm font-medium" aria-live="polite">
            {packs}
          </span>
          <button
            type="button"
            className="flex size-8 items-center justify-center rounded-full hover:bg-muted disabled:opacity-40"
            onClick={() => onPacks(packs + 1)}
            disabled={packs >= 99}
            aria-label={t("Augmenter")}
          >
            <Plus className="size-3.5" />
          </button>
        </div>

        {editing ? (
          <form
            className="flex items-center gap-1"
            onSubmit={(e) => {
              e.preventDefault();
              const n = Number(priceDraft.replace(",", "."));
              if (!Number.isFinite(n) || n < 0 || n > 1000) {
                toast.error(t("Prix invalide"));
                return;
              }
              onPrice(n);
              setEditing(false);
              toast.success(t("Prix de {name} mis à jour", { name }));
            }}
          >
            <label htmlFor={`price-${item.ingredientId}`} className="sr-only">
              {t("Prix d'un conditionnement")}
            </label>
            <Input
              id={`price-${item.ingredientId}`}
              autoFocus
              inputMode="decimal"
              value={priceDraft}
              onChange={(e) => setPriceDraft(e.target.value)}
              className="h-8 w-20 rounded-lg text-sm"
            />
            <Button type="submit" size="icon-sm" variant="secondary" aria-label={t("Valider le prix")}>
              <Check />
            </Button>
            <Button type="button" size="icon-sm" variant="ghost" aria-label={t("Annuler")} onClick={() => setEditing(false)}>
              <X />
            </Button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              setPriceDraft(String(item.packPrice));
              setEditing(true);
            }}
            className="group/price flex items-center gap-1 rounded-lg px-1.5 py-1 text-right hover:bg-muted"
            aria-label={t("Modifier le prix de {name}", { name })}
          >
            <span className="tabular text-sm font-semibold">{f.euro(packs * item.packPrice)}</span>
            <Pencil className="size-3 text-muted-foreground" />
          </button>
        )}

        <div className="flex items-center gap-1">
          {item.customPrice && !editing && (
            <button
              type="button"
              className="rounded-md px-1.5 py-0.5 text-[10px] text-muted-foreground underline-offset-2 hover:underline"
              onClick={() => onPrice(null)}
              title={t("Revenir au prix indicatif")}
            >
              {t("prix perso")}
            </button>
          )}
          {onAlwaysHave && (
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={onAlwaysHave}
              aria-label={t("J'ai toujours {name} chez moi", { name })}
              title={t("Toujours chez moi : ne plus l'ajouter à mes listes")}
            >
              <House />
            </Button>
          )}
          <Button size="icon-sm" variant="ghost" onClick={onRemove} aria-label={t("Supprimer {name} de la liste", { name })}>
            <Trash2 />
          </Button>
        </div>
      </div>
    </li>
  );
}
