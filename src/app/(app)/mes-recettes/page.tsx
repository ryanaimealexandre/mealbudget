import type { Metadata } from "next";
import { MyRecipesView } from "@/components/my-recipes/my-recipes-view";

export const metadata: Metadata = {
  title: "Mes recettes",
  description: "Tes recettes perso, avec leur prix par portion calculé, utilisables dans tes menus.",
  robots: { index: false },
};

export default function MyRecipesPage() {
  return <MyRecipesView />;
}
