import type { Metadata } from "next";
import { ExpenseSharingView } from "@/components/expenses/expense-sharing-view";

export const metadata: Metadata = {
  title: "Partage des frais",
  description: "Coloc, couple, famille : qui a payé les courses, qui doit combien à qui.",
  robots: { index: false },
};

export default function ExpenseSharingPage() {
  return <ExpenseSharingView />;
}
