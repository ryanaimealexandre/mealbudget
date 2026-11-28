import { SiteFooterEn, SiteHeaderEn } from "@/components/en/site-chrome-en";
import { EnglishLocaleInit } from "@/components/layout/language-switch";

/**
 * English pages (SEO). The root <html> is in French, so the English content is
 * wrapped in lang="en"; each page also declares hreflang alternates to its French twin.
 */
export default function EnglishLayout({ children }: LayoutProps<"/en">) {
  return (
    <div lang="en" className="flex min-h-full flex-1 flex-col">
      <EnglishLocaleInit />
      <SiteHeaderEn />
      <main id="content" className="flex-1">
        {children}
      </main>
      <SiteFooterEn />
    </div>
  );
}
