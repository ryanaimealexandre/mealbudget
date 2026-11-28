import type { MetadataRoute } from "next";
import { RECIPES } from "@/lib/catalog";
import { RECIPES_EN } from "@/lib/i18n/en/catalog-en";
import { GUIDES } from "@/lib/seo/guides";
import { enGuideForFrSlug } from "@/lib/seo/guides-en";
import { MENU_PAGES } from "@/lib/seo/menu-pages";
import { enPageForFrSlug } from "@/lib/seo/menu-pages-en";
import { absoluteUrl } from "@/lib/site";

type Freq = "weekly" | "monthly" | "yearly";

/** Paire FR/EN : chaque version déclare l'autre (hreflang) dans le sitemap. */
function pair(fr: string, en: string, priority: number, changeFrequency: Freq): MetadataRoute.Sitemap {
  const languages = { fr: absoluteUrl(fr), en: absoluteUrl(en), "x-default": absoluteUrl(fr) };
  return [
    { url: absoluteUrl(fr), priority, changeFrequency, alternates: { languages } },
    { url: absoluteUrl(en), priority: Math.max(0.1, priority - 0.1), changeFrequency, alternates: { languages } },
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number; changeFrequency: Freq }[] = [
    { path: "/onboarding", priority: 0.8, changeFrequency: "monthly" },
    { path: "/generateur", priority: 0.8, changeFrequency: "monthly" },
    { path: "/tarifs", priority: 0.7, changeFrequency: "monthly" },
    { path: "/etudiant", priority: 0.8, changeFrequency: "weekly" },
  ];
  return [
    ...pair("/mentions-legales", "/en/legal-notice", 0.2, "yearly"),
    ...pair("/confidentialite", "/en/privacy", 0.2, "yearly"),
    ...pair("/cgu", "/en/terms", 0.2, "yearly"),
    ...pair("/", "/en", 1, "weekly"),
    ...pair("/menus", "/en/meal-plans", 0.9, "weekly"),
    ...pair("/recettes", "/en/recipes", 0.8, "weekly"),
    ...pages.map((p) => ({ url: absoluteUrl(p.path), priority: p.priority, changeFrequency: p.changeFrequency })),
    ...MENU_PAGES.flatMap((p) => {
      const en = enPageForFrSlug(p.slug);
      return en
        ? pair(`/menus/${p.slug}`, `/en/meal-plans/${en.slug}`, 0.85, "monthly")
        : [{ url: absoluteUrl(`/menus/${p.slug}`), priority: 0.85, changeFrequency: "monthly" as const }];
    }),
    { url: absoluteUrl("/en/guides"), priority: 0.7, changeFrequency: "monthly" as const },
    ...GUIDES.flatMap((g) => {
      const en = enGuideForFrSlug(g.slug);
      return en
        ? pair(`/guides/${g.slug}`, `/en/guides/${en.slug}`, 0.9, "monthly")
        : [{ url: absoluteUrl(`/guides/${g.slug}`), priority: 0.9, changeFrequency: "monthly" as const }];
    }),
    ...RECIPES.flatMap((r) =>
      RECIPES_EN[r.id]
        ? pair(`/recettes/${r.slug}`, `/en/recipes/${RECIPES_EN[r.id].slug}`, 0.6, "monthly")
        : [{ url: absoluteUrl(`/recettes/${r.slug}`), priority: 0.6, changeFrequency: "monthly" as const }],
    ),
  ];
}
