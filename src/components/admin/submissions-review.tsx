"use client";

import { Check, Copy, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getIngredient, recipeFacts } from "@/lib/catalog";
import type { Recipe } from "@/lib/domain/types";
import { euro, formatQty } from "@/lib/format";

type Submission = {
  id: string;
  recipe_id: string;
  recipe: Recipe;
  status: "pending" | "approved" | "rejected";
  review_note: string | null;
  created_at: string;
};

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/œ/g, "oe")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

/** Entrée prête à coller dans src/lib/catalog/recipes.ts (le catalogue TS fait foi). */
function catalogSnippet(r: Recipe): string {
  const slug = slugify(r.name);
  const entry: Partial<Recipe> = { ...r, id: slug, slug };
  delete entry.custom;
  return JSON.stringify(entry, null, 2).replace(/"(\w+)":/g, "$1:") + ",";
}

/**
 * Relecture des recettes proposées par la communauté (réservée aux comptes ADMIN_EMAILS).
 * Accepter ne publie rien automatiquement : la recette est ajoutée au catalogue par un
 * commit (extrait fourni), puis synchronisée avec la base comme les autres.
 */
export function SubmissionsReview() {
  const [status, setStatus] = useState<Submission["status"]>("pending");
  const [items, setItems] = useState<Submission[] | null>(null);
  const [denied, setDenied] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState<string | null>(null);

  const [version, setVersion] = useState(0);
  const load = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let alive = true;
    fetch(`/api/admin/submissions?status=${status}`)
      .then(async (res) => {
        if (!alive) return;
        if (!res.ok) setDenied(true);
        else setItems(((await res.json()) as { submissions: Submission[] }).submissions);
      })
      .catch(() => {
        if (alive) setDenied(true);
      });
    return () => {
      alive = false;
    };
  }, [status, version]);

  const decide = async (id: string, next: "approved" | "rejected") => {
    await fetch("/api/admin/submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: next, note: notes[id] || undefined }),
    });
    load();
  };

  if (denied) return <div className="container-page py-10 text-center text-muted-foreground">Page introuvable.</div>;

  return (
    <div className="container-page space-y-6 py-6 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-black tracking-tight">Propositions de recettes</h1>
        <div className="flex gap-2">
          {(["pending", "approved", "rejected"] as const).map((s) => (
            <Button key={s} variant={s === status ? "default" : "outline"} size="sm" onClick={() => setStatus(s)}>
              {s === "pending" ? "À relire" : s === "approved" ? "Acceptées" : "Refusées"}
            </Button>
          ))}
        </div>
      </div>
      {items === null ? (
        <p className="text-muted-foreground">Chargement…</p>
      ) : items.length === 0 ? (
        <p className="text-muted-foreground">Aucune proposition.</p>
      ) : (
        <ul className="space-y-4">
          {items.map((s) => {
            const r = s.recipe;
            const facts = recipeFacts(r);
            return (
              <li key={s.id} className="space-y-3 rounded-2xl bg-card p-5 ring-[1.5px] ring-ink">
                <div>
                  <h2 className="text-lg font-semibold">
                    {r.emoji} {r.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {r.description} · {r.prepMinutes} min · {euro(facts.costPerPortion)} / portion · {facts.kcalPerPortion} kcal ·
                    reçue le {new Date(s.created_at).toLocaleDateString("fr-FR")}
                  </p>
                </div>
                <ul className="text-sm">
                  {r.ingredients.map((ri) => (
                    <li key={ri.id}>
                      {getIngredient(ri.id).name} : {formatQty(ri.qty, getIngredient(ri.id))} / portion{ri.optional ? " (facultatif)" : ""}
                    </li>
                  ))}
                </ul>
                <ol className="list-decimal pl-5 text-sm">
                  {r.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
                {s.status === "pending" ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      placeholder="Note pour l'auteur (facultatif)"
                      value={notes[s.id] ?? ""}
                      maxLength={500}
                      onChange={(e) => setNotes((n) => ({ ...n, [s.id]: e.target.value }))}
                      className="max-w-md"
                    />
                    <Button size="sm" onClick={() => decide(s.id, "approved")}>
                      <Check aria-hidden="true" /> Accepter
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => decide(s.id, "rejected")}>
                      <X aria-hidden="true" /> Refuser
                    </Button>
                  </div>
                ) : (
                  s.review_note && <p className="text-sm text-muted-foreground">Note : {s.review_note}</p>
                )}
                {s.status === "approved" && (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      À ajouter dans src/lib/catalog/recipes.ts (puis traduction EN, seed et base de prod) :
                    </p>
                    <pre className="max-h-64 overflow-auto rounded-xl bg-muted p-3 text-xs">{catalogSnippet(r)}</pre>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        void navigator.clipboard.writeText(catalogSnippet(r));
                        setCopied(s.id);
                      }}
                    >
                      <Copy aria-hidden="true" /> {copied === s.id ? "Copié" : "Copier"}
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
