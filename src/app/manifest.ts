import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MealBudget — Menus économiques",
    short_name: "MealBudget",
    description: "Planificateur de repas économique avec liste de courses automatique.",
    start_url: "/tableau-de-bord",
    display: "standalone",
    background_color: "#fff1dc",
    theme_color: "#fff1dc",
    lang: "fr",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
