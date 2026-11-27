import type { Metadata } from "next";
import { ShoppingListView } from "@/components/shopping/shopping-list-view";

export const metadata: Metadata = {
  title: "Liste de courses",
  robots: { index: false },
};

export default function ShoppingPage() {
  return <ShoppingListView />;
}
