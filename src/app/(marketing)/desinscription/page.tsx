import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Désinscription",
  robots: { index: false, follow: false },
};

const COPY = {
  fr: {
    ok: "C'est fait : tu ne recevras plus le rappel du dimanche.",
    okHint: "Tu peux le réactiver à tout moment depuis ton profil.",
    error: "Ce lien de désinscription n'est pas valide ou a expiré.",
    errorHint: "Connecte-toi et coupe le rappel depuis ton profil, ou écris-nous à contact@mealbudget.eu.",
    profile: "Aller à mon profil",
    home: "Retour à l'accueil",
  },
  en: {
    ok: "Done: you won't receive the Sunday reminder anymore.",
    okHint: "You can turn it back on anytime from your profile.",
    error: "This unsubscribe link is invalid or has expired.",
    errorHint: "Sign in and turn off the reminder from your profile, or e-mail us at contact@mealbudget.eu.",
    profile: "Go to my profile",
    home: "Back to home",
  },
} as const;

type Search = Promise<{ status?: string; lang?: string }>;

export default function UnsubscribePage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <UnsubscribeResult searchParams={searchParams} />
    </Suspense>
  );
}

async function UnsubscribeResult({ searchParams }: { searchParams: Search }) {
  const { status, lang } = await searchParams;
  const c = COPY[lang === "en" ? "en" : "fr"];
  const ok = status === "ok";
  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-16" lang={lang === "en" ? "en" : "fr"}>
      <div className="max-w-md rounded-2xl bg-card p-8 text-center ring-[1.5px] ring-ink">
        {ok ? (
          <CheckCircle2 className="mx-auto mb-4 size-10 text-success" aria-hidden="true" />
        ) : (
          <CircleAlert className="mx-auto mb-4 size-10 text-muted-foreground" aria-hidden="true" />
        )}
        <h1 className="mb-2 text-xl font-semibold">{ok ? c.ok : c.error}</h1>
        <p className="mb-6 text-sm text-muted-foreground">{ok ? c.okHint : c.errorHint}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/profil" className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            {c.profile}
          </Link>
          <Link href={lang === "en" ? "/en" : "/"} className="rounded-xl px-4 py-2 text-sm font-medium ring-[1.5px] ring-ink">
            {c.home}
          </Link>
        </div>
      </div>
    </div>
  );
}
