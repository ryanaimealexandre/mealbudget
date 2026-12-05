import type { Metadata } from "next";
import { ChallengesView } from "@/components/challenges/challenges-view";

export const metadata: Metadata = {
  title: "Défis",
  description: "Défis budget et badges MealBudget.",
  robots: { index: false },
};

export default function ChallengesPage() {
  return <ChallengesView />;
}
