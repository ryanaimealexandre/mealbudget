import type { ReactNode } from "react";
import { LEGAL } from "@/lib/legal";

/** Mise en page commune des pages légales. */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="container-page max-w-3xl py-12 sm:py-16">
      <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Dernière mise à jour : {LEGAL.updatedAt}</p>
      <div className="mt-10 space-y-8 text-sm leading-relaxed text-foreground/90 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-2 [&_ul]:space-y-1.5">
        {children}
      </div>
    </article>
  );
}

/** Champ à compléter par l'éditeur du site avant la mise en production. */
export function ToFill({ children }: { children: ReactNode }) {
  return <mark className="rounded bg-warning-soft px-1 text-warning">[À compléter : {children}]</mark>;
}

/** Affiche une valeur de lib/legal.ts, ou un champ « À compléter » si elle manque. */
export function LegalValue({ value, label }: { value: string | null; label: string }) {
  return value ? <>{value}</> : <ToFill>{label}</ToFill>;
}

/** E-mail de contact cliquable (ou champ à compléter). */
export function ContactEmail() {
  return LEGAL.email ? (
    <a href={`mailto:${LEGAL.email}`} className="underline underline-offset-2">
      {LEGAL.email}
    </a>
  ) : (
    <ToFill>e-mail de contact</ToFill>
  );
}
