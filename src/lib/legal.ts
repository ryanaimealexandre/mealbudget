/**
 * Informations légales de l'éditeur — SOURCE UNIQUE utilisée par les mentions
 * légales, la politique de confidentialité et les CGU/CGV.
 *
 * Chaque valeur `null` est affichée sur le site comme « À compléter ».
 * Remplis ces champs avant d'accepter de vrais paiements.
 */
export const LEGAL = {
  /** Nom et prénom de l'entrepreneur (ou raison sociale). */
  editorName: null as string | null,
  /** Forme juridique. */
  legalForm: "Entrepreneur individuel (micro-entreprise)",
  /** Numéro SIREN (obligatoire pour vendre). */
  siren: null as string | null,
  /** Adresse postale publiée (adresse de domiciliation possible). */
  address: null as string | null,
  /** E-mail de contact public. */
  email: "contact@mealbudget.eu" as string | null,
  /** Mention TVA, ex. « TVA non applicable, art. 293 B du CGI » en franchise en base. */
  vatMention: null as string | null,
  /** Médiateur de la consommation (nom + site), obligatoire pour vendre à des particuliers. */
  mediator: null as string | null,
  /** Date de dernière mise à jour des documents. */
  updatedAt: "28 novembre 2026",
  /** Même date, pour les traductions anglaises (à mettre à jour en même temps). */
  updatedAtEn: "28 November 2026",
} as const;

export const HOSTING = {
  site: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com",
  data: "Supabase Inc. — base de données hébergée dans l'Union européenne (région Paris, France)",
  payments: "Stripe Payments Europe Ltd., 1 Grand Canal Street Lower, Dublin 2, Irlande — stripe.com",
  email: "Brevo (Sendinblue SAS), Paris, France — brevo.com",
} as const;

/** Hébergeurs, version anglaise (pages légales traduites). */
export const HOSTING_EN = {
  site: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States — vercel.com",
  data: "Supabase Inc. — database hosted in the European Union (Paris region, France)",
  payments: "Stripe Payments Europe Ltd., 1 Grand Canal Street Lower, Dublin 2, Ireland — stripe.com",
  email: "Brevo (Sendinblue SAS), Paris, France — brevo.com",
} as const;

/** Champs encore manquants (affichés dans le README et utiles avant la mise en production). */
export function missingLegalFields(): string[] {
  const labels: Record<string, string> = {
    editorName: "nom de l'éditeur",
    siren: "SIREN",
    address: "adresse",
    email: "e-mail de contact",
    vatMention: "mention TVA",
    mediator: "médiateur de la consommation",
  };
  return Object.entries(labels)
    .filter(([key]) => LEGAL[key as keyof typeof LEGAL] === null)
    .map(([, label]) => label);
}
