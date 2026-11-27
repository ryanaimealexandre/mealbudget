import type { Metadata } from "next";
import { LegalPage, ToFill } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "Conditions d'utilisation", alternates: { canonical: "/cgu" } };

export default function TermsPage() {
  return (
    <LegalPage title="Conditions générales d'utilisation" updated="26 novembre 2026">
      <section>
        <h2>Objet</h2>
        <p>
          MealBudget est un service en ligne de planification de repas qui génère des menus, des recettes et des listes de courses à
          partir des informations fournies par l&apos;utilisateur.
        </p>
      </section>
      <section>
        <h2>Nature des informations</h2>
        <p>
          Les prix sont indicatifs et estimés ; ils peuvent différer des prix pratiqués en magasin. Les valeurs nutritionnelles sont
          approximatives. Le service ne fournit pas de conseil médical ou diététique. L&apos;utilisateur reste responsable de vérifier
          la composition des produits au regard de ses allergies.
        </p>
      </section>
      <section>
        <h2>Offres</h2>
        <p>
          L&apos;offre gratuite permet 1 génération de menu par semaine et 3 remplacements de repas par semaine. L&apos;offre Premium
          (3,99 € par mois ou 29,99 € par an) lève ces limites. L&apos;abonnement est sans engagement et résiliable à tout moment depuis
          le profil ; la résiliation prend effet à la fin de la période payée.
        </p>
        <p>
          Droit de rétractation : <ToFill>modalités applicables</ToFill>.
        </p>
      </section>
      <section>
        <h2>Compte</h2>
        <p>
          L&apos;utilisateur s&apos;engage à fournir une adresse e-mail valide et à garder son mot de passe confidentiel. Il peut
          demander la suppression de son compte à tout moment.
        </p>
      </section>
      <section>
        <h2>Droit applicable</h2>
        <p>
          Les présentes conditions sont soumises au droit français. <ToFill>juridiction compétente et médiateur de la consommation</ToFill>.
        </p>
      </section>
    </LegalPage>
  );
}
