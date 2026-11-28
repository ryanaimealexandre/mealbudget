import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL } from "@/lib/legal";

/** Layout of the English legal pages: translation provided for information, the French version prevails. */
export function LegalPageEn({ title, frHref, children }: { title: string; frHref: string; children: ReactNode }) {
  return (
    <article className="container-page max-w-3xl py-12 sm:py-16">
      <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {LEGAL.updatedAtEn}</p>
      <p className="mt-6 rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">
        This English translation is provided for your convenience. In case of any discrepancy, the{" "}
        <Link href={frHref} hrefLang="fr" lang="fr" className="underline">
          French version
        </Link>{" "}
        prevails.
      </p>
      <div className="mt-10 space-y-8 text-sm leading-relaxed text-foreground/90 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-2 [&_ul]:space-y-1.5">
        {children}
      </div>
    </article>
  );
}

export function ToFillEn({ children }: { children: ReactNode }) {
  return <mark className="rounded bg-warning-soft px-1 text-warning">[To be completed: {children}]</mark>;
}

export function LegalValueEn({ value, label }: { value: string | null; label: string }) {
  return value ? <>{value}</> : <ToFillEn>{label}</ToFillEn>;
}

export function ContactEmailEn() {
  return LEGAL.email ? (
    <a href={`mailto:${LEGAL.email}`} className="underline underline-offset-2">
      {LEGAL.email}
    </a>
  ) : (
    <ToFillEn>contact e-mail</ToFillEn>
  );
}

/** The legal form is stored in French in lib/legal.ts. */
export const LEGAL_FORM_EN = "sole trader (French micro-entreprise)";
