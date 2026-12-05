import type { Metadata } from "next";
import { SpendingView } from "@/components/spending/spending-view";

export const metadata: Metadata = {
  title: "Mes dépenses",
  description: "Ce que tu as vraiment payé en caisse, semaine après semaine.",
  robots: { index: false },
};

export default function SpendingPage() {
  return <SpendingView />;
}
