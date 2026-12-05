import type { Metadata } from "next";
import { FridgeView } from "@/components/fridge/fridge-view";

export const metadata: Metadata = {
  title: "Vider mon frigo",
  description: "Les recettes que tu peux cuisiner avec ce qu'il te reste dans le frigo et les placards.",
  robots: { index: false },
};

export default function FridgePage() {
  return <FridgeView />;
}
