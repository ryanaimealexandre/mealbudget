import type { Metadata } from "next";
import { OnboardingWizard } from "@/components/planner/onboarding-wizard";

export const metadata: Metadata = {
  title: "Créer mon menu",
  description: "Réponds à quelques questions et reçois ton menu de la semaine avec la liste de courses.",
  alternates: { canonical: "/onboarding" },
};

export default function OnboardingPage() {
  return <OnboardingWizard />;
}
