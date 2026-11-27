import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MealBudget — Menus économiques",
    short_name: "MealBudget",
    description: "Planificateur de repas économique avec liste de courses automatique.",
    start_url: "/tableau-de-bord",
    display: "standalone",
    background_color: "#faf8f3",
    theme_color: "#173f2f",
    lang: "fr",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
