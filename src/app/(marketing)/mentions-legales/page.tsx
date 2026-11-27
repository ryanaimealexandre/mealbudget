import type { Metadata } from "next";
import { LegalPage, ToFill } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "Mentions légales", alternates: { canonical: "/mentions-legales" } };

export default function LegalNoticePage() {
  return (
    <LegalPage title="Mentions légales" updated="26 novembre 2026">
      <section>
        <h2>Éditeur du site</h2>
        <p>
          <ToFill>raison sociale ou nom de l&apos;éditeur</ToFill>, <ToFill>forme juridique et capital</ToFill>, immatriculé sous le
          numéro <ToFill>SIREN / RCS</ToFill>, dont le siège est situé <ToFill>adresse</ToFill>.
        </p>
        <p>
          Directeur de la publication : <ToFill>nom</ToFill>. Contact : <ToFill>adresse e-mail de contact</ToFill>.
        </p>
      </section>
      <section>
        <h2>Hébergement</h2>
        <p>
          Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Les données des comptes
          utilisateurs sont hébergées par Supabase (région choisie lors de la configuration du projet).
        </p>
      </section>
      <section>
        <h2>Prix et informations nutritionnelles</h2>
        <p>
          Les prix affichés sont des prix indicatifs estimés, non issus d&apos;un relevé en magasin, et n&apos;ont aucune valeur
          contractuelle. Les calories sont des approximations. Les informations sur les allergènes sont fournies à titre indicatif :
          vérifie toujours les étiquettes des produits.
        </p>
      </section>
      <section>
        <h2>Propriété intellectuelle</h2>
        <p>Les contenus du site (textes, recettes, interface) sont protégés. Toute reproduction sans autorisation est interdite.</p>
      </section>
    </LegalPage>
  );
}
