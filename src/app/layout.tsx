import type { Metadata, Viewport } from "next";
import { Fraunces, Geist_Mono, Instrument_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Providers } from "@/components/providers";
import { SITE } from "@/lib/site";
import "./globals.css";

// Titres : Fraunces (serif gourmande, avec italique) · Texte : Instrument Sans.
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], style: ["normal", "italic"], display: "swap" });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "MealBudget — Menus de la semaine pas chers et liste de courses",
    template: "%s · MealBudget",
  },
  description: SITE.description,
  applicationName: SITE.name,
  // Validation Google Search Console (propriété https://mealbudget.eu/). À garder en place.
  verification: { google: "sGnlaI2aKYi6lJG80--D2qjB1vxqunjDR-xbHuifJNw" },
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    title: "MealBudget — Mange toute la semaine avec 25 €",
    description: SITE.description,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#fff1dc",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${fraunces.variable} ${instrument.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
        {/* Mesure d'audience Vercel : sans cookie ni identifiant persistant (voir /confidentialite). */}
        <Analytics />
      </body>
    </html>
  );
}
