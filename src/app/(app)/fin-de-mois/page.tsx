import type { Metadata } from "next";
import { MonthEndView } from "@/components/month-end/month-end-view";

export const metadata: Metadata = {
  title: "Mode fin de mois",
  description: "Quelques jours de repas avec ce qu'il te reste, pour un budget minimal.",
  robots: { index: false },
};

export default function MonthEndPage() {
  return <MonthEndView />;
}
