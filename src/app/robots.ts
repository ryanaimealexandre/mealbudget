import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/auth/", "/tableau-de-bord", "/planning", "/courses", "/profil", "/reinitialiser-mot-de-passe"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
