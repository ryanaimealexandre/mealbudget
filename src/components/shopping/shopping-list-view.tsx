"use client";

import { Check, ClipboardCopy, Minus, Pencil, Plus, Printer, RotateCcw, ShoppingBasket, Trash2, Undo2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORY_LABELS, CATEGORY_ORDER, getIngredient, getRecipe } from "@/lib/catalog";
import { buildShoppingList, EMPTY_SHOPPING_STATE, shoppingTotals, type ShoppingItem } from "@/lib/engine";
import { euro, formatQty } from "@/lib/format";
import { PRICE_DISCLAIMER } from "@/lib/site";
import { useAppStore, useCurrentPlan, useHydrated } from "@/lib/store/app-store";
import { useAccount } from "@/lib/account/account-provider";
import { pushPreferences, pushShoppingDebounced } from "@/lib/sync/cloud";
import { cn } from "@/lib/utils";
import { Amount } from "@/components/i18n/fixed-label";

export function ShoppingListView() {
  const hydrated = useHydrated();
  const plan = useCurrentPlan();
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
          title="Ta liste de courses est vide"
          description="Elle se remplit automatiquement dès que tu génères ton menu de la semaine."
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

  const list = useMemo(() => buildShoppingList(plan.meals, plan.input, overrides), [plan.meals, plan.input, overrides]);
  const totals = shoppingTotals(list, state);

  const sync = () => pushShoppingDebounced(plan.remoteId, useAppStore.getState().shopping[plan.id] ?? EMPTY_SHOPPING_STATE);
  const act = (fn: () => void) => {
    fn();
    sync();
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
          `${CATEGORY_LABELS[g.category]}\n` +
          g.items
            .map((i) => {
              const packs = state.packs[i.ingredientId] ?? i.packs;
              return `${state.checked[i.ingredientId] ? "☑" : "☐"} ${i.name} — ${packs} × ${i.packLabel}`;
            })
            .join("\n"),
      )
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(`Liste de courses MealBudget (≈ ${euro(totals.total)})\n\n${text}`);
      toast.success("Liste copiée dans le presse-papiers");
    } catch {
      toast.error("Impossible de copier la liste sur cet appareil.");
    }
  };

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title="Liste de courses"
        description={`${totals.count} produits · regroupés par rayon`}
        actions={
          <>
            <Button variant="outline" onClick={copyList}>
              <ClipboardCopy />
              Copier
            </Button>
            <Button variant="outline" onClick={() => window.print()} className="hidden sm:inline-flex">
              <Printer />
              Imprimer
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                act(() => actions.resetShopping(plan.id));
                toast("Liste réinitialisée");
              }}
            >
              <RotateCcw />
              Réinitialiser
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g.category} aria-labelledby={`cat-${g.category}`}>
              <h2 id={`cat-${g.category}`} className="mb-2 text-sm font-semibold text-muted-foreground">
                {CATEGORY_LABELS[g.category]}
              </h2>
              <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card ring-1 ring-border">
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
                      toast(`${item.name} retiré de la liste`, {
                        action: { label: "Annuler", onClick: () => act(() => actions.restoreItem(plan.id, item.ingredientId)) },
                      });
                    }}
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
            <section aria-labelledby="pantry-title" className="rounded-2xl border border-dashed p-4">
              <h2 id="pantry-title" className="text-sm font-semibold">
                Déjà chez toi : à sortir des placards
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Tu as indiqué les avoir déjà en quantité suffisante : ils ne sont pas comptés dans le panier.
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {list.pantryChecks.map((i) => (
                  <li key={i.ingredientId} className="rounded-full bg-muted px-3 py-1 text-xs">
                    {i.name} · {formatQty(i.needed, getIngredient(i.ingredientId))}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {removed.length > 0 && (
            <section aria-labelledby="removed-title">
              <h2 id="removed-title" className="mb-2 text-sm font-semibold text-muted-foreground">
                Retirés de la liste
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
                      {i.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="order-first space-y-4 xl:sticky xl:top-6 xl:order-none xl:self-start">
          <section className="rounded-2xl bg-brand-700 p-5 text-primary-foreground">
            <h2 className="text-sm text-primary-foreground/70">Total du panier</h2>
            <p className="tabular mt-1 text-3xl font-semibold">{euro(totals.total)}</p>
            <p className={cn("mt-1 text-sm", over ? "text-[#ffd8a8]" : "text-primary-foreground/75")}>
              {/* Montants isolés et non traduits : ils restent à jour même avec Google Traduction. */}
              {over ? (
                <span>
                  Dépasse ton budget de<Amount className="ms-[0.3em]">{euro(totals.total - plan.input.budget)}</Amount>
                </span>
              ) : (
                <span>
                  Budget :<Amount className="ms-[0.3em]">{euro(plan.input.budget)}</Amount>
                </span>
              )}
            </p>
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-xs text-primary-foreground/75">
                <span>
                  <Amount className="me-[0.3em]">
                    {totals.checkedCount}/{totals.count}
                  </Amount>
                  achetés
                </span>
                <span className="tabular">{euro(totals.checkedTotal)}</span>
              </div>
              <Progress value={totals.progress * 100} className="h-2 bg-white/15 [&>[data-slot=progress-indicator]]:bg-brand-300" aria-label="Progression des courses" />
            </div>
          </section>
          <p className="text-xs text-muted-foreground">{PRICE_DISCLAIMER}</p>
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
}: {
  item: ShoppingItem;
  checked: boolean;
  packs: number;
  onToggle: () => void;
  onPacks: (n: number) => void;
  onRemove: () => void;
  onPrice: (price: number | null) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [priceDraft, setPriceDraft] = useState(String(item.packPrice));
  const ing = getIngredient(item.ingredientId);
  const usedIn = item.usedIn.map((id) => getRecipe(id).name);
  const checkboxId = `chk-${item.ingredientId}`;

  return (
    <li className={cn("flex flex-col gap-3 p-3 sm:flex-row sm:items-center", checked && "bg-muted/50")}>
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Checkbox id={checkboxId} checked={checked} onCheckedChange={onToggle} className="mt-0.5 size-5 rounded-md" />
        <label htmlFor={checkboxId} className="min-w-0 flex-1 cursor-pointer">
          <span className={cn("block font-medium", checked && "text-muted-foreground line-through")}>{item.name}</span>
          <span className="block text-xs text-muted-foreground">
            Il te faut {formatQty(item.needed, ing)} · {item.packLabel}
          </span>
          {item.owned > 0 && item.owned !== Infinity && (
            <span className="block text-xs font-medium text-brand-500">
              Tu en as déjà {formatQty(item.owned, ing)} : il reste {formatQty(item.needed - item.owned, ing)} à acheter
            </span>
          )}
          <span className="block truncate text-xs text-muted-foreground/80" title={usedIn.join(", ")}>
            Pour : {usedIn.join(", ")}
          </span>
        </label>
      </div>

      <div className="flex items-center justify-between gap-3 pl-8 sm:pl-0">
        <div className="flex items-center rounded-full border bg-card" role="group" aria-label={`Quantité de ${item.name}`}>
          <button
            type="button"
            className="flex size-8 items-center justify-center rounded-full hover:bg-muted disabled:opacity-40"
            onClick={() => onPacks(packs - 1)}
            disabled={packs <= 0}
            aria-label="Diminuer"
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
            aria-label="Augmenter"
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
                toast.error("Prix invalide");
                return;
              }
              onPrice(n);
              setEditing(false);
              toast.success(`Prix de ${item.name} mis à jour`);
            }}
          >
            <label htmlFor={`price-${item.ingredientId}`} className="sr-only">
              Prix d&apos;un conditionnement
            </label>
            <Input
              id={`price-${item.ingredientId}`}
              autoFocus
              inputMode="decimal"
              value={priceDraft}
              onChange={(e) => setPriceDraft(e.target.value)}
              className="h-8 w-20 rounded-lg text-sm"
            />
            <Button type="submit" size="icon-sm" variant="secondary" aria-label="Valider le prix">
              <Check />
            </Button>
            <Button type="button" size="icon-sm" variant="ghost" aria-label="Annuler" onClick={() => setEditing(false)}>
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
            aria-label={`Modifier le prix de ${item.name}`}
          >
            <span className="tabular text-sm font-semibold">{euro(packs * item.packPrice)}</span>
            <Pencil className="size-3 text-muted-foreground" />
          </button>
        )}

        <div className="flex items-center gap-1">
          {item.customPrice && !editing && (
            <button
              type="button"
              className="rounded-md px-1.5 py-0.5 text-[10px] text-muted-foreground underline-offset-2 hover:underline"
              onClick={() => onPrice(null)}
              title="Revenir au prix indicatif"
            >
              prix perso
            </button>
          )}
          <Button size="icon-sm" variant="ghost" onClick={onRemove} aria-label={`Supprimer ${item.name} de la liste`}>
            <Trash2 />
          </Button>
        </div>
      </div>
    </li>
  );
}
