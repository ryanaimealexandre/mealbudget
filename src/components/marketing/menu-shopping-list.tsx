import { CATEGORY_LABELS, CATEGORY_ORDER, getIngredient } from "@/lib/catalog";
import type { ShoppingListData } from "@/lib/engine";
import { euro, formatQty } from "@/lib/format";
import { PRICE_DISCLAIMER } from "@/lib/site";

/** Liste de courses d'un menu type, regroupée par rayon (rendu serveur). */
export function MenuShoppingList({ list, total }: { list: ShoppingListData; total: number }) {
  const groups = CATEGORY_ORDER.map((c) => ({ c, items: list.items.filter((i) => i.category === c) })).filter((g) => g.items.length > 0);
  return (
    <div className="rounded-2xl bg-card ring-[1.5px] ring-ink">
      <div className="flex items-end justify-between gap-3 border-b p-4 sm:p-5">
        <p className="text-sm text-muted-foreground">
          {list.items.length} produits à acheter, regroupés par rayon
        </p>
        <p className="tabular text-xl font-semibold">{euro(total)}</p>
      </div>
      <div className="grid gap-6 p-4 sm:grid-cols-2 sm:p-5">
        {groups.map(({ c, items }) => (
          <section key={c} aria-label={CATEGORY_LABELS[c]}>
            <h3 className="mb-2 text-sm font-semibold">{CATEGORY_LABELS[c]}</h3>
            <ul className="space-y-1.5 text-sm">
              {items.map((i) => (
                <li key={i.ingredientId} className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0">
                    {i.name}
                    <span className="block text-xs text-muted-foreground">
                      {i.packs} × {i.packLabel} · il en faut {formatQty(i.needed, getIngredient(i.ingredientId))}
                    </span>
                  </span>
                  <span className="tabular shrink-0 text-muted-foreground">{euro(i.packs * i.packPrice)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {list.pantryChecks.length > 0 && (
        <p className="border-t px-4 py-3 text-xs text-muted-foreground sm:px-5">
          Considérés comme déjà dans tes placards : {list.pantryChecks.map((i) => i.name.toLowerCase()).join(", ")}.
        </p>
      )}
      <p className="border-t bg-muted/30 px-4 py-3 text-xs text-muted-foreground sm:px-5">{PRICE_DISCLAIMER}</p>
    </div>
  );
}
