import type { Metadata } from "next";
import { GeneratorView } from "@/components/planner/generator-view";

export const metadata: Metadata = {
  title: "Générateur de menus économiques",
  description:
    "Indique ton budget, ton équipement et tes préférences : MealBudget génère ton menu de 7 jours et ta liste de courses.",
  alternates: { canonical: "/generateur" },
};

export default function GeneratorPage() {
  return <GeneratorView />;
}
