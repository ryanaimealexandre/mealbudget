import Link from "next/link";
import { CATEGORY_ORDER, getIngredient, getRecipe } from "@/lib/catalog";
import type { MealSlot, PlannedMeal } from "@/lib/domain/types";
import type { ShoppingListData } from "@/lib/engine";
import { CATEGORY_LABELS_EN, DAY_SHORT_EN_FULL, SLOT_LABELS_EN } from "@/lib/i18n/en/catalog-en";
import { euroEn, formatQtyEn, ingredientNameEn, packLabelEn, PRICE_DISCLAIMER_EN, recipeEn } from "@/lib/i18n/en/format-en";

/** Day-by-day table of an English meal plan (engine output, rendered on the server). */
export function MenuTableEn({
  meals,
  slots,
  total,
  budget,
  itemsToBuy,
  caption,
}: {
  meals: PlannedMeal[];
  slots: MealSlot[];
  total: number;
  budget: number;
  itemsToBuy: number;
  caption: string;
}) {
  return (
    <figure className="overflow-hidden rounded-2xl bg-card ring-[1.5px] ring-ink">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b p-4 sm:p-5">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Generated plan</p>
          <p className="tabular mt-1 font-heading text-2xl font-black">
            {euroEn(total)}{" "}
            <span className="text-sm font-normal text-muted-foreground">
              of shopping · {meals.length} meals · budget {euroEn(budget)}
            </span>
          </p>
        </div>
        <p className="text-xs text-muted-foreground">{itemsToBuy} items to buy</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-xs text-muted-foreground">
              <th scope="col" className="w-16 px-4 py-2 font-medium">
                Day
              </th>
              {slots.map((s) => (
                <th key={s} scope="col" className="px-4 py-2 font-medium">
                  {SLOT_LABELS_EN[s]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAY_SHORT_EN_FULL.map((d, day) => (
              <tr key={d} className="border-b last:border-0">
                <th scope="row" className="px-4 py-2.5 font-medium">
                  {d}
                </th>
                {slots.map((s) => {
                  const meal = meals.find((m) => m.day === day && m.slot === s);
                  if (!meal) return <td key={s} />;
                  const r = getRecipe(meal.recipeId);
                  const en = recipeEn(r);
                  return (
                    <td key={s} className="px-4 py-2.5">
                      <Link href={`/en/recipes/${en.slug}`} className="hover:text-brand-500 hover:underline">
                        <span aria-hidden="true">{r.emoji} </span>
                        {en.name}
                      </Link>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="border-t bg-muted/30 p-4 text-xs text-muted-foreground">
        {caption} {PRICE_DISCLAIMER_EN}
      </figcaption>
    </figure>
  );
}

/** Shopping list grouped by aisle, in English. */
export function ShoppingListEn({ list, total }: { list: ShoppingListData; total: number }) {
  const groups = CATEGORY_ORDER.map((c) => ({ c, items: list.items.filter((i) => i.category === c) })).filter((g) => g.items.length > 0);
  return (
    <div className="rounded-2xl bg-card ring-[1.5px] ring-ink">
      <div className="flex items-end justify-between gap-3 border-b p-4 sm:p-5">
        <p className="text-sm text-muted-foreground">{list.items.length} items to buy, grouped by aisle</p>
        <p className="tabular text-xl font-semibold">{euroEn(total)}</p>
      </div>
      <div className="grid gap-6 p-4 sm:grid-cols-2 sm:p-5">
        {groups.map(({ c, items }) => (
          <section key={c} aria-label={CATEGORY_LABELS_EN[c]}>
            <h3 className="mb-2 text-sm font-semibold">{CATEGORY_LABELS_EN[c]}</h3>
            <ul className="space-y-1.5 text-sm">
              {items.map((i) => (
                <li key={i.ingredientId} className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0">
                    {ingredientNameEn(i.ingredientId)}
                    <span className="block text-xs text-muted-foreground">
                      {i.packs} × {packLabelEn(i.ingredientId)} · you need {formatQtyEn(i.needed, getIngredient(i.ingredientId))}
                    </span>
                  </span>
                  <span className="tabular shrink-0 text-muted-foreground">{euroEn(i.packs * i.packPrice)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {list.pantryChecks.length > 0 && (
        <p className="border-t px-4 py-3 text-xs text-muted-foreground sm:px-5">
          Assumed to be in your cupboards already: {list.pantryChecks.map((i) => ingredientNameEn(i.ingredientId).toLowerCase()).join(", ")}.
        </p>
      )}
      <p className="border-t bg-muted/30 px-4 py-3 text-xs text-muted-foreground sm:px-5">{PRICE_DISCLAIMER_EN}</p>
    </div>
  );
}
