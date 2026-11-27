import { GraduationCap, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/app-shell";
import { RecipeExplorer } from "@/components/recipe/recipe-explorer";
import { STUDENT_FILTERS } from "@/lib/catalog/student-filters";
import { Button } from "@/components/ui/button";
import { RECIPES, recipeFacts } from "@/lib/catalog";
import { PRICE_DISCLAIMER } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mode étudiant : recettes à moins de 2 €, micro-ondes, meal prep",
  description:
    "Recettes étudiantes économiques : moins de 2 € la portion, au micro-ondes, sans four, 5 ingrédients maximum, meal prep et produits longue conservation.",
  alternates: { canonical: "/etudiant" },
};

export default function StudentPage() {
  const counts = STUDENT_FILTERS.map((f) => ({
    ...f,
    count: RECIPES.filter((r) => f.test(r, recipeFacts(r))).length,
  }));

  return (
    <div className="container-page py-6 sm:py-8">
      <PageHeader
        title="Mode étudiant"
        description="Petit budget, petite cuisine, peu de temps : les recettes qui vont avec."
        actions={
          <Button asChild>
            <Link href="/generateur">
              <Sparkles />
              Menu étudiant de la semaine
            </Link>
          </Button>
        }
      />

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-4">
        {counts.map((c) => (
          <div key={c.id} className="rounded-2xl bg-card p-4 ring-1 ring-border">
            <GraduationCap className="size-4 text-brand-500" />
            <p className="mt-2 text-sm font-medium leading-snug">{c.label}</p>
            <p className="tabular text-xs text-muted-foreground">{c.count} recettes</p>
          </div>
        ))}
      </div>

      <RecipeExplorer defaultFilter="moins-1" />
      <p className="mt-8 text-xs text-muted-foreground">{PRICE_DISCLAIMER}</p>
    </div>
  );
}
