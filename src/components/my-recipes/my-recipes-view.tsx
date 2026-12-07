"use client";

import { ArrowLeft, ChefHat, Clock, Pencil, Plus, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { UpgradeDialog } from "@/components/billing/upgrade-dialog";
import { PageHeader } from "@/components/layout/app-shell";
import { RecipeIngredients } from "@/components/recipe/recipe-ingredients";
import { RecipeVisual } from "@/components/recipe/recipe-visual";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccount } from "@/lib/account/account-provider";
import { LIMITS } from "@/lib/billing/plans";
import { recipeFacts } from "@/lib/catalog";
import type { Recipe } from "@/lib/domain/types";
import { useFmt } from "@/lib/i18n/use-fmt";
import { useT } from "@/lib/i18n/use-locale";
import { useAppStore, useHydrated } from "@/lib/store/app-store";
import { pushCustomRecipesDebounced } from "@/lib/sync/cloud";
import { RecipeEditor } from "./recipe-editor";

type Submission = { status: "pending" | "approved" | "rejected"; note: string | null };

function Loading() {
  return (
    <div className="container-page space-y-4 py-6">
      <Skeleton className="h-9 w-60" />
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}

/** Statut des propositions à la communauté (comptes connectés uniquement). */
function useSubmissions(enabled: boolean) {
  const [submissions, setSubmissions] = useState<Record<string, Submission>>({});
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    fetch("/api/recipe-submissions")
      .then((res) => (res.ok ? (res.json() as Promise<{ submissions: Record<string, Submission> }>) : null))
      .then((data) => {
        if (alive && data) setSubmissions(data.submissions);
      })
      // Hors ligne : on n'affiche simplement pas les statuts.
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [enabled, version]);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  return { submissions, refresh };
}

/** Page « Mes recettes » : liste, création. */
export function MyRecipesView() {
  const hydrated = useHydrated();
  if (!hydrated) return <Loading />;
  return <MyRecipesContent />;
}

function MyRecipesContent() {
  const t = useT();
  const { tier, user } = useAccount();
  const recipes = useAppStore((s) => s.customRecipes);
  const save = useAppStore((s) => s.saveCustomRecipe);
  const [creating, setCreating] = useState(false);
  const [upgrade, setUpgrade] = useState(false);
  const limit = LIMITS[tier].customRecipes;
  const { submissions } = useSubmissions(Boolean(user));

  const startCreate = () => {
    if (recipes.length >= limit) setUpgrade(true);
    else setCreating(true);
  };

  if (creating) {
    return (
      <div className="container-page py-6 sm:py-8">
        <PageHeader title="Nouvelle recette" description="Compose ta recette avec les produits du catalogue : on calcule le reste." />
        <RecipeEditor
          onCancel={() => setCreating(false)}
          onSave={(r) => {
            save(r);
            if (user) pushCustomRecipesDebounced();
            setCreating(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title="Mes recettes"
        description="Tes recettes à toi, privées. Le générateur peut les placer dans tes menus, avec leur prix calculé."
        actions={
          <Button onClick={startCreate}>
            <Plus aria-hidden="true" />
            {t("Nouvelle recette")}
          </Button>
        }
      />
      <p className="mb-4 text-sm text-muted-foreground">
        {t("{count} / {limit} recettes", { count: recipes.length, limit })}
        {tier === "free" && ` · ${t("Premium : jusqu'à 30 recettes perso.")}`}
      </p>
      {recipes.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center">
          <ChefHat className="mx-auto mb-3 size-8 text-brand-500" aria-hidden="true" />
          <p className="mb-4 text-sm text-muted-foreground">
            {t("Ajoute la recette de famille ou ton plat fétiche : il pourra apparaître dans tes menus de la semaine.")}
          </p>
          <Button onClick={startCreate}>{t("Créer ma première recette")}</Button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {recipes.map((r, i) => (
            <li key={r.id}>
              <CustomRecipeCard recipe={r} submission={submissions[r.id]} inactive={i >= limit} />
            </li>
          ))}
        </ul>
      )}
      <UpgradeDialog open={upgrade} onOpenChange={setUpgrade} reason="customRecipes" />
    </div>
  );
}

function SubmissionBadge({ submission }: { submission?: Submission }) {
  const t = useT();
  if (!submission) return null;
  const label =
    submission.status === "pending"
      ? t("Proposée · en relecture")
      : submission.status === "approved"
        ? t("Acceptée pour le catalogue")
        : t("Non retenue");
  return <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium">{label}</span>;
}

function CustomRecipeCard({ recipe, submission, inactive }: { recipe: Recipe; submission?: Submission; inactive: boolean }) {
  const t = useT();
  const f = useFmt();
  const facts = recipeFacts(recipe);
  return (
    <Link
      href={`/mes-recettes/voir?id=${recipe.id}`}
      className="group flex h-full gap-3 rounded-2xl bg-card p-3 ring-[1.5px] ring-ink press hover:shadow-hard"
    >
      <RecipeVisual recipe={recipe} size="sm" className="size-14 shrink-0" />
      <div className="min-w-0 flex-1 space-y-1">
        <h2 className="leading-snug font-medium group-hover:text-brand-500">{recipe.name}</h2>
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3" aria-hidden="true" />
            {f.minutes(recipe.prepMinutes)}
          </span>
          <span>{t("{price} / portion", { price: f.euro(facts.costPerPortion) })}</span>
          <span>{facts.kcalPerPortion} kcal</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          <SubmissionBadge submission={submission} />
          {inactive && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{t("Hors limite de l'offre gratuite : pas utilisée dans les menus")}</span>
          )}
        </div>
      </div>
    </Link>
  );
}

/** Fiche d'une recette perso : détail, modification, suppression, proposition à la communauté. */
export function CustomRecipeView() {
  const hydrated = useHydrated();
  if (!hydrated) return <Loading />;
  return (
    <Suspense fallback={<Loading />}>
      <CustomRecipeContent />
    </Suspense>
  );
}

function CustomRecipeContent() {
  const t = useT();
  const f = useFmt();
  const router = useRouter();
  const id = useSearchParams().get("id") ?? "";
  const { user } = useAccount();
  const recipe = useAppStore((s) => s.customRecipes.find((r) => r.id === id));
  const save = useAppStore((s) => s.saveCustomRecipe);
  const remove = useAppStore((s) => s.deleteCustomRecipe);
  const [editing, setEditing] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const { submissions, refresh } = useSubmissions(Boolean(user));

  if (!recipe) {
    return (
      <div className="container-page py-10 text-center">
        <p className="mb-4 text-muted-foreground">{t("Cette recette n'existe pas (ou plus) sur cet appareil.")}</p>
        <Button asChild variant="outline">
          <Link href="/mes-recettes">{t("Retour à mes recettes")}</Link>
        </Button>
      </div>
    );
  }

  if (editing) {
    return (
      <div className="container-page py-6 sm:py-8">
        <PageHeader title="Modifier la recette" />
        <RecipeEditor
          initial={recipe}
          onCancel={() => setEditing(false)}
          onSave={(r) => {
            save(r);
            if (user) pushCustomRecipesDebounced();
            setEditing(false);
          }}
        />
      </div>
    );
  }

  const facts = recipeFacts(recipe);
  const submission = submissions[recipe.id];

  const destroy = () => {
    if (!window.confirm(t("Supprimer « {name} » ? Les menus déjà générés la gardent.", { name: recipe.name }))) return;
    remove(recipe.id);
    if (user) pushCustomRecipesDebounced();
    router.push("/mes-recettes");
  };

  const propose = async () => {
    setSending(true);
    setMessage(null);
    try {
      const res = await fetch("/api/recipe-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipe }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) setMessage(data.error ?? t("L'envoi a échoué. Réessaie dans un instant."));
      else {
        setMessage(t("Merci ! Ta recette sera relue avant d'entrer dans le catalogue public."));
        refresh();
      }
    } catch {
      setMessage(t("Impossible de joindre le serveur. Vérifie ta connexion et réessaie."));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container-page py-6 sm:py-8">
      <Link href="/mes-recettes" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t("Mes recettes")}
      </Link>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <RecipeVisual recipe={recipe} size="lg" className="size-24 shrink-0" />
        <div className="min-w-0 flex-1 space-y-1">
          <h1 className="text-3xl font-black tracking-tight">{recipe.name}</h1>
          {recipe.description && <p className="text-muted-foreground">{recipe.description}</p>}
          <p className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
            <span>{f.minutes(recipe.prepMinutes)}</span>
            <span>{t("{price} / portion", { price: f.euro(facts.costPerPortion) })}</span>
            <span>{facts.kcalPerPortion} kcal</span>
            <span>{facts.allergens.length ? facts.allergens.map((a) => f.allergen(a)).join(", ") : t("Aucun allergène majeur")}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setEditing(true)}>
            <Pencil aria-hidden="true" />
            {t("Modifier")}
          </Button>
          <Button variant="destructive" onClick={destroy}>
            <Trash2 aria-hidden="true" />
            {t("Supprimer")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Suspense fallback={<Skeleton className="h-64 rounded-2xl" />}>
          <RecipeIngredients recipe={recipe} />
        </Suspense>
        <div className="space-y-6">
          <section className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
            <h2 className="mb-3 text-lg font-semibold">{t("Préparation")}</h2>
            <ol className="list-decimal space-y-2 pl-5">
              {recipe.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
            {recipe.tips && <p className="mt-4 rounded-xl bg-secondary p-3 text-sm">{recipe.tips}</p>}
          </section>

          <section className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
            <h2 className="mb-1 text-lg font-semibold">{t("Proposer à la communauté")}</h2>
            <p className="mb-3 text-sm text-muted-foreground">
              {t("Si elle est retenue après relecture, ta recette rejoindra le catalogue public de MealBudget (sans ton nom ni ton e-mail).")}
            </p>
            {submission && (
              <p className="mb-3 text-sm">
                <SubmissionBadge submission={submission} />
                {submission.note && <span className="ml-2 text-muted-foreground">{submission.note}</span>}
              </p>
            )}
            {!user ? (
              <Button asChild variant="outline">
                <Link href="/connexion?next=/mes-recettes">{t("Se connecter pour proposer")}</Link>
              </Button>
            ) : submission?.status === "approved" ? null : (
              <Button variant="secondary" onClick={propose} disabled={sending}>
                <Send aria-hidden="true" />
                {submission ? t("Renvoyer la version actuelle") : t("Proposer cette recette")}
              </Button>
            )}
            {message && (
              <p role="status" className="mt-3 text-sm">
                {message}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
