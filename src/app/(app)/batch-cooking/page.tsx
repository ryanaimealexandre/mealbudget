import type { Metadata } from "next";
import { BatchView } from "@/components/batch/batch-view";

export const metadata: Metadata = {
  title: "Batch cooking du dimanche",
  description: "Cuisine en une fois les plats du début de semaine à partir de ton menu.",
  robots: { index: false },
};

export default function BatchCookingPage() {
  return <BatchView />;
}
