import type { Metadata } from "next";
import { CustomRecipeView } from "@/components/my-recipes/my-recipes-view";

export const metadata: Metadata = {
  title: "Ma recette",
  robots: { index: false },
};

/** Recette perso (?id=perso-…) : stockée sur l'appareil (et le compte), affichée côté client. */
export default function CustomRecipePage() {
  return <CustomRecipeView />;
}
