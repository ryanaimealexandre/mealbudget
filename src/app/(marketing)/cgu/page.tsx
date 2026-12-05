import type { Metadata } from "next";
import Link from "next/link";
import { ContactEmail, LegalPage, LegalValue } from "@/components/legal/legal-page";
import { LIMITS, OFFERS } from "@/lib/billing/plans";
import { euro } from "@/lib/format";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Conditions générales d'utilisation et de vente",
  alternates: { canonical: "/cgu", languages: { fr: "/cgu", en: "/en/terms", "x-default": "/cgu" } },
};

export default function TermsPage() {
  return (
    <LegalPage title="Conditions générales d'utilisation et de vente">
      <section>
        <h2>1. Objet</h2>
        <p>
          Les présentes conditions régissent l&apos;utilisation du service MealBudget, planificateur de repas en ligne qui génère des
          menus, des recettes et des listes de courses, ainsi que la souscription à l&apos;offre Premium. Le service est édité par{" "}
          <LegalValue value={LEGAL.editorName} label="nom de l'éditeur" /> (voir les{" "}
          <Link href="/mentions-legales" className="underline">
            mentions légales
          </Link>
          ). Utiliser le service ou souscrire un abonnement vaut acceptation des présentes conditions.
        </p>
      </section>

      <section>
        <h2>2. Accès au service et compte</h2>
        <p>
          Le service est accessible gratuitement sans compte ; les données sont alors enregistrées dans le navigateur. La création
          d&apos;un compte permet de les retrouver sur plusieurs appareils et est nécessaire pour souscrire Premium.
          L&apos;utilisateur fournit une adresse e-mail valide et garde son mot de passe confidentiel. Il peut demander la
          suppression de son compte à tout moment à l&apos;adresse <ContactEmail />.
        </p>
      </section>

      <section>
        <h2>3. Nature des informations fournies</h2>
        <p>
          Les prix affichés sont des <strong>prix indicatifs estimés</strong> et peuvent différer des prix pratiqués en magasin. Les
          valeurs nutritionnelles sont approximatives. Les menus ne constituent pas un conseil médical ou diététique.
          L&apos;utilisateur reste responsable de vérifier la composition des produits au regard de ses allergies et intolérances.
        </p>
      </section>

      <section>
        <h2>4. Offres et prix</h2>
        <ul>
          <li>
            <strong>Gratuit</strong> : {LIMITS.free.generationsPerWeek} génération de menu et {LIMITS.free.replacementsPerWeek}{" "}
            remplacements de repas par semaine, liste de courses, recettes, historique des {LIMITS.free.historyWeeks} dernières
            semaines.
          </li>
          <li>
            <strong>Premium mensuel</strong> : {euro(OFFERS.monthly.price)} par mois ; <strong>Premium annuel</strong> :{" "}
            {euro(OFFERS.yearly.price)} par an. Premium lève les limites de l&apos;offre gratuite.
          </li>
        </ul>
        <p>
          Les prix sont indiqués en euros, toutes taxes comprises. <LegalValue value={LEGAL.vatMention} label="mention relative à la TVA" />.
          Ils peuvent évoluer ; tout changement est notifié avant le renouvellement suivant et l&apos;abonné peut résilier avant
          qu&apos;il ne s&apos;applique.
        </p>
      </section>

      <section>
        <h2>5. Souscription, paiement et renouvellement</h2>
        <p>
          La souscription se fait depuis la page Tarifs. Le paiement est réalisé par carte via le prestataire sécurisé Stripe au
          moment de la souscription, puis à chaque échéance. L&apos;abonnement est <strong>reconduit automatiquement</strong> pour
          une période identique (un mois ou un an) jusqu&apos;à résiliation. Une confirmation et un reçu sont envoyés par e-mail.
        </p>
      </section>

      <section>
        <h2>6. Droit de rétractation</h2>
        <p>
          Le consommateur dispose en principe d&apos;un délai de 14 jours pour se rétracter. Toutefois, Premium donne un accès
          immédiat à un service et à des contenus numériques. Conformément à l&apos;article L221-28 du Code de la consommation,{" "}
          <strong>
            l&apos;utilisateur demande expressément l&apos;exécution immédiate et reconnaît perdre son droit de rétractation
          </strong>{" "}
          en cochant la case prévue à cet effet avant le paiement. Sans cet accord, la souscription n&apos;est pas possible. Cet
          accord est rappelé sur la page de paiement et conservé avec la commande.
        </p>
      </section>

      <section>
        <h2>7. Résiliation</h2>
        <p>
          L&apos;abonné peut résilier à tout moment, sans frais, depuis Profil › Gérer mon abonnement. La résiliation prend effet à
          la fin de la période déjà payée : Premium reste accessible jusqu&apos;à cette date, puis le compte repasse sur l&apos;offre
          gratuite. Les périodes entamées ne sont pas remboursées. Les menus et listes de courses restent accessibles.
        </p>
      </section>

      <section>
        <h2>7 bis. Parrainage</h2>
        <p>
          Chaque compte dispose d&apos;un lien de parrainage personnel (page Parrainage). Une personne qui crée son compte avec ce
          lien (le « filleul ») bénéficie, si elle n&apos;a jamais été abonnée, du premier mois de l&apos;offre Premium mensuelle
          offert ; un moyen de paiement lui est demandé et l&apos;abonnement se renouvelle ensuite au prix normal, sauf résiliation
          avant la fin du mois offert.
        </p>
        <p>
          Lorsque le filleul règle sa première facture payante, le parrain reçoit un crédit d&apos;un mois de l&apos;offre mensuelle
          (3,99 €) déduit de ses prochaines factures. Si le parrain n&apos;est pas abonné, ce crédit est conservé et appliqué dès
          qu&apos;il souscrit. Le crédit n&apos;est ni remboursable ni convertible en argent. Les récompenses sont limitées à 12
          mois par an et par parrain. Le parrainage de soi-même, la création de comptes fictifs ou toute utilisation abusive
          entraînent l&apos;annulation des avantages. MealBudget peut modifier ou arrêter le programme à tout moment, sans effet sur
          les avantages déjà acquis.
        </p>
      </section>

      <section>
        <h2>8. Disponibilité et responsabilité</h2>
        <p>
          L&apos;éditeur s&apos;efforce d&apos;assurer l&apos;accès au service en continu mais ne peut garantir l&apos;absence
          d&apos;interruption (maintenance, incident d&apos;un prestataire). Sa responsabilité ne saurait être engagée en cas
          d&apos;écart entre les prix indicatifs et les prix réels, ni en cas d&apos;usage des recettes sans vérification de la
          composition des produits.
        </p>
      </section>

      <section>
        <h2>9. Données personnelles</h2>
        <p>
          Le traitement des données est décrit dans la{" "}
          <Link href="/confidentialite" className="underline">
            politique de confidentialité
          </Link>
          .
        </p>
      </section>

      <section>
        <h2>10. Réclamations et médiation</h2>
        <p>
          Toute réclamation peut être adressée à <ContactEmail />. En cas de litige non résolu, le consommateur peut recourir
          gratuitement au médiateur de la consommation : <LegalValue value={LEGAL.mediator} label="nom et site du médiateur" />.
        </p>
      </section>

      <section>
        <h2>11. Modification et droit applicable</h2>
        <p>
          Les présentes conditions peuvent être modifiées ; la version applicable est celle en vigueur à la date d&apos;utilisation
          ou de renouvellement. Elles sont soumises au droit français. À défaut de résolution amiable, le litige relève des
          juridictions compétentes selon les règles de droit commun.
        </p>
      </section>
    </LegalPage>
  );
}
