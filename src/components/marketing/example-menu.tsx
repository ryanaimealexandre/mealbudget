import Link from "next/link";
import { getRecipe } from "@/lib/catalog";
import type { GeneratorInput } from "@/lib/domain/types";
import { buildShoppingList, generatePlan } from "@/lib/engine";
import { DAY_SHORT, euro, SLOT_LABELS } from "@/lib/format";
import { PRICE_DISCLAIMER } from "@/lib/site";

/**
 * Exemple de menu produit par le VRAI moteur à partir d'une graine fixe
 * (rendu côté serveur, prérendu au build). Rien n'est saisi à la main.
 */
export function ExampleMenu({ input, seed, caption }: { input: GeneratorInput; seed: number; caption: string }) {
  const result = generatePlan(input, { seed });
  if (!result.ok) return null;
  const list = buildShoppingList(result.meals, input);
  const slots = input.slots;

  return (
    <figure className="overflow-hidden rounded-2xl bg-card ring-[1.5px] ring-ink">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b p-4 sm:p-5">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Exemple généré</p>
          <p className="tabular mt-1 font-heading text-2xl font-black">
            {euro(result.summary.shoppingTotal)}{" "}
            <span className="text-sm font-normal text-muted-foreground">
              de courses · {result.meals.length} repas · budget {euro(input.budget)}
            </span>
          </p>
        </div>
        <p className="text-xs text-muted-foreground">{list.items.length} produits à acheter</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-xs text-muted-foreground">
              <th scope="col" className="w-16 px-4 py-2 font-medium">
                Jour
              </th>
              {slots.map((s) => (
                <th key={s} scope="col" className="px-4 py-2 font-medium">
                  {SLOT_LABELS[s]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAY_SHORT.map((d, day) => (
              <tr key={d} className="border-b last:border-0">
                <th scope="row" className="px-4 py-2.5 font-medium">
                  {d}
                </th>
                {slots.map((s) => {
                  const meal = result.meals.find((m) => m.day === day && m.slot === s);
                  if (!meal) return <td key={s} />;
                  const r = getRecipe(meal.recipeId);
                  return (
                    <td key={s} className="px-4 py-2.5">
                      <Link href={`/recettes/${r.slug}`} className="hover:text-brand-500 hover:underline">
                        <span aria-hidden="true">{r.emoji} </span>
                        {r.name}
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
        {caption} {PRICE_DISCLAIMER}
      </figcaption>
    </figure>
  );
}
