import type { Metadata } from "next";
import { LegalPage, ToFill } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "Politique de confidentialité", alternates: { canonical: "/confidentialite" } };

export default function PrivacyPage() {
  return (
    <LegalPage title="Politique de confidentialité" updated="26 novembre 2026">
      <section>
        <h2>Responsable du traitement</h2>
        <p>
          <ToFill>identité et coordonnées du responsable du traitement</ToFill>.
        </p>
      </section>
      <section>
        <h2>Données traitées</h2>
        <ul>
          <li>
            <strong>Sans compte :</strong> tes menus, listes de courses, préférences et prix personnalisés sont enregistrés uniquement
            dans le stockage local de ton navigateur. Seules les contraintes nécessaires au calcul d&apos;un menu (budget, équipement,
            régime…) sont envoyées au serveur au moment du calcul, sans être conservées.
          </li>
          <li>
            <strong>Avec un compte :</strong> ton adresse e-mail, ton profil alimentaire (dont tes allergies si tu les renseignes), tes
            menus et listes de courses sont enregistrés dans notre base de données afin de te les rendre accessibles sur tes appareils.
          </li>
          <li>
            <strong>Abonnement :</strong> les paiements sont traités par Stripe. Nous conservons l&apos;identifiant client Stripe et
            l&apos;état de l&apos;abonnement, jamais tes données bancaires.
          </li>
        </ul>
      </section>
      <section>
        <h2>Finalités et bases légales</h2>
        <p>
          Fourniture du service et gestion de l&apos;abonnement (exécution du contrat), sécurité du service (intérêt légitime). Les
          informations d&apos;allergies servent uniquement à filtrer les recettes ; tu peux les retirer à tout moment de ton profil.
        </p>
      </section>
      <section>
        <h2>Cookies</h2>
        <p>
          Le site n&apos;utilise ni cookies publicitaires ni traceurs de mesure d&apos;audience. Seuls des cookies techniques de session
          sont déposés lorsque tu te connectes à ton compte.
        </p>
      </section>
      <section>
        <h2>Durée de conservation</h2>
        <p>
          Les données du compte sont conservées tant que le compte est actif. <ToFill>durée de conservation après suppression ou
          inactivité</ToFill>.
        </p>
      </section>
      <section>
        <h2>Tes droits</h2>
        <p>
          Tu disposes d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de portabilité et d&apos;opposition. Pour les
          exercer : <ToFill>adresse e-mail de contact</ToFill>. Tu peux aussi introduire une réclamation auprès de la CNIL.
        </p>
      </section>
    </LegalPage>
  );
}
