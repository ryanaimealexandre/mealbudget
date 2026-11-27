import type { MetadataRoute } from "next";
import { RECIPES } from "@/lib/catalog";
import { GUIDES } from "@/lib/seo/guides";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/onboarding", priority: 0.8, changeFrequency: "monthly" },
    { path: "/generateur", priority: 0.8, changeFrequency: "monthly" },
    { path: "/tarifs", priority: 0.7, changeFrequency: "monthly" },
    { path: "/recettes", priority: 0.8, changeFrequency: "weekly" },
    { path: "/etudiant", priority: 0.8, changeFrequency: "weekly" },
    { path: "/mentions-legales", priority: 0.2, changeFrequency: "yearly" },
    { path: "/confidentialite", priority: 0.2, changeFrequency: "yearly" },
    { path: "/cgu", priority: 0.2, changeFrequency: "yearly" },
  ];
  return [
    ...pages.map((p) => ({ url: absoluteUrl(p.path), priority: p.priority, changeFrequency: p.changeFrequency })),
    ...GUIDES.map((g) => ({ url: absoluteUrl(`/guides/${g.slug}`), priority: 0.9, changeFrequency: "monthly" as const })),
    ...RECIPES.map((r) => ({ url: absoluteUrl(`/recettes/${r.slug}`), priority: 0.6, changeFrequency: "monthly" as const })),
  ];
}
