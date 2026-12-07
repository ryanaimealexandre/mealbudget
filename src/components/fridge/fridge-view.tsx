"use client";

import { CheckCircle2, Clock, Refrigerator, ShoppingBasket } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { PageHeader } from "@/components/layout/app-shell";
import { StockEditor } from "@/components/planner/stock-editor";
import { RecipeVisual } from "@/components/recipe/recipe-visual";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccount } from "@/lib/account/account-provider";
import { getIngredient } from "@/lib/catalog";
import type { StockItem } from "@/lib/domain/types";
import { fridgeMatches, type FridgeMatch } from "@/lib/engine/fridge";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { PRICE_DISCLAIMER } from "@/lib/site";
import { useAppStore, useHydrated } from "@/lib/store/app-store";
import { pushPreferences } from "@/lib/sync/cloud";

/** Page « Vider mon frigo » : ce qu'on peut cuisiner avec ce qu'on a déjà. */
export function FridgeView() {
  const hydrated = useHydrated();
  if (!hydrated) {
    return (
      <div className="container-page space-y-4 py-6">
        <Skeleton className="h-9 w-60" />
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }
  return <FridgeContent />;
}

function FridgeContent() {
  const t = useT();
  const { user } = useAccount();
  const profile = useAppStore((s) => s.profile);
  const overrides = useAppStore((s) => s.priceOverrides);
  const setProfile = useAppStore((s) => s.setProfile);
  const stock = profile.stock ?? [];

  const matches = useMemo(() => fridgeMatches(profile, overrides), [profile, overrides]);
  const ready = matches.filter((m) => m.missing.length === 0);
  const almost = matches.filter((m) => m.missing.length > 0);

  const updateStock = (next: StockItem[]) => {
    const updated = { ...profile, stock: next };
    setProfile(updated);
    if (user) void pushPreferences(updated, useAppStore.getState().priceOverrides);
  };

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title="Vider mon frigo"
        description="Indique ce qu'il te reste : on te montre ce que tu peux cuisiner avec, sans courses ou presque."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <section aria-labelledby="fridge-stock" className="h-fit rounded-2xl bg-card p-5 ring-[1.5px] ring-ink lg:sticky lg:top-6">
          <h2 id="fridge-stock" className="mb-1 flex items-center gap-2 font-semibold">
            <Refrigerator className="size-4 text-brand-500" aria-hidden="true" />
            {t("Ce que j'ai chez moi")}
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">
            {t("Les basiques de placard (sel, huile, épices…) de ton profil sont comptés automatiquement.")}
          </p>
          <StockEditor value={stock} onChange={updateStock} />
        </section>

        <div className="space-y-8">
          {stock.length === 0 ? (
            <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              {t("Ajoute au moins un produit (ex. œufs, pâtes, courgettes) pour voir les recettes possibles.")}
            </p>
          ) : matches.length === 0 ? (
            <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              {t("Aucune recette ne correspond pour l'instant. Ajoute d'autres produits ou vérifie ton régime dans ton profil.")}
            </p>
          ) : (
            <>
              <ResultSection
                title={t("Tu as tout ce qu'il faut ({count})", { count: ready.length })}
                empty={t("Aucune recette complète avec ce stock : regarde juste en dessous, il manque peu.")}
                matches={ready}
                people={profile.people}
              />
              <ResultSection
                title={t("Il manque 1 ou 2 produits ({count})", { count: almost.length })}
                matches={almost}
                people={profile.people}
              />
            </>
          )}
          <p className="text-xs text-muted-foreground">{t(PRICE_DISCLAIMER)}</p>
        </div>
      </div>
    </div>
  );
}

function ResultSection({ title, matches, people, empty }: { title: string; matches: FridgeMatch[]; people: number; empty?: string }) {
  if (matches.length === 0 && !empty) return null;
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {matches.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {matches.slice(0, 24).map((m) => (
            <li key={m.recipe.id}>
              <FridgeCard match={m} people={people} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function FridgeCard({ match, people }: { match: FridgeMatch; people: number }) {
  const t = useT();
  const f = useFmt();
  const { recipe, used, missing, missingCost, usesPerishable } = match;
  const href = `${f.recipeHref(recipe)}?portions=${people}`;
  return (
    <Link
      href={href}
      className="group flex h-full gap-3 rounded-2xl bg-card p-3 ring-[1.5px] ring-ink transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <RecipeVisual recipe={recipe} size="sm" className="size-14 shrink-0" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <h3 className="leading-snug font-medium group-hover:text-brand-500">{f.recipeName(recipe)}</h3>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3" aria-hidden="true" />
            {f.minutes(recipe.prepMinutes)}
          </span>
          {usesPerishable && <span className="font-medium text-brand-500">{t("utilise tes produits à consommer vite")}</span>}
        </p>
        <p className="text-xs">
          <span className="text-muted-foreground">{t("Utilise :")} </span>
          {used.map((id) => f.ingredientName(id)).join(", ")}
        </p>
        {missing.length === 0 ? (
          <p className="flex items-center gap-1 text-xs font-medium text-success">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            {t("Rien à acheter")}
          </p>
        ) : (
          <p className="flex items-start gap-1 text-xs">
            <ShoppingBasket className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>
              {t("À acheter : {items} (≈ {cost})", {
                items: missing.map((m) => `${f.ingredientName(m.id)} (${f.qty(m.qty, getIngredient(m.id))})`).join(", "),
                cost: f.euro(missingCost),
              })}
            </span>
          </p>
        )}
      </div>
    </Link>
  );
}
