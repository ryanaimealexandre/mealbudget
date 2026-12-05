import type { Metadata } from "next";
import { ContactEmail, LegalPage, LegalValue } from "@/components/legal/legal-page";
import { HOSTING, LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Politique de confidentialité", alternates: { canonical: "/confidentialite", languages: { fr: "/confidentialite", en: "/en/privacy", "x-default": "/confidentialite" } } };

export default function PrivacyPage() {
  return (
    <LegalPage title="Politique de confidentialité">
      <section>
        <h2>Responsable du traitement</h2>
        <p>
          <LegalValue value={LEGAL.editorName} label="nom de l'éditeur" />, {LEGAL.legalForm.toLowerCase()},{" "}
          <LegalValue value={LEGAL.address} label="adresse" />. Contact pour toute question sur tes données : <ContactEmail />.
        </p>
      </section>

      <section>
        <h2>Données traitées et finalités</h2>
        <ul>
          <li>
            <strong>Sans compte.</strong> Tes menus, listes de courses, préférences et prix personnalisés sont enregistrés uniquement
            dans le stockage local de ton navigateur. Pour calculer un menu, tes critères (budget, équipement, régime, allergies…)
            sont envoyés au serveur le temps du calcul, sans être conservés.
          </li>
          <li>
            <strong>Avec un compte.</strong> Adresse e-mail et mot de passe (chiffré par notre prestataire d&apos;authentification),
            profil alimentaire, menus, listes de courses, prix personnalisés, recettes favorites et compteurs d&apos;utilisation
            de l&apos;offre gratuite.
            Finalité : te fournir le service et retrouver tes données sur tous tes appareils.
          </li>
          <li>
            <strong>Allergies et régime alimentaire.</strong> Ces informations sont facultatives : tu choisis de les renseigner, et
            elles servent uniquement à exclure des recettes. Tu peux les retirer à tout moment depuis ton profil.
          </li>
          <li>
            <strong>Abonnement.</strong> Le paiement est traité par Stripe. Nous conservons l&apos;identifiant client Stripe, l&apos;offre
            souscrite, l&apos;état et l&apos;échéance de l&apos;abonnement. Nous ne voyons ni ne stockons jamais tes données bancaires.
          </li>
          <li>
            <strong>Liste de courses partagée.</strong> Si tu crées un lien de partage, toute personne qui a ce lien peut voir la
            liste (produits, quantités, prix indicatifs) et cocher des produits, sans voir ton adresse e-mail. Tu peux désactiver le
            lien à tout moment.
          </li>
          <li>
            <strong>Parrainage.</strong> Nous enregistrons ton code de parrainage, le lien entre parrain et filleul et l&apos;état de
            la récompense. Le parrain voit seulement le nombre d&apos;amis inscrits et abonnés, jamais leur identité.
          </li>
        </ul>
      </section>

      <section>
        <h2>Bases légales</h2>
        <ul>
          <li>Exécution du contrat : création du compte, fourniture du service, gestion de l&apos;abonnement.</li>
          <li>Consentement : informations d&apos;allergies et de régime, que tu renseignes volontairement.</li>
          <li>Obligation légale : conservation des données de facturation.</li>
          <li>Intérêt légitime : sécurité du service et prévention des abus (limitation du nombre de requêtes).</li>
        </ul>
      </section>

      <section>
        <h2>Destinataires et sous-traitants</h2>
        <ul>
          <li>{HOSTING.data} : comptes et données de l&apos;application.</li>
          <li>{HOSTING.site} : hébergement du site et mesure d&apos;audience (Vercel Web Analytics).</li>
          <li>{HOSTING.payments} : paiements, en tant que responsable de traitement pour ses propres obligations.</li>
        </ul>
        <p>
          Certains prestataires sont établis hors de l&apos;Union européenne ; les transferts éventuels sont encadrés par les
          garanties prévues par le RGPD (clauses contractuelles types de la Commission européenne ou décision d&apos;adéquation).
          Tes données ne sont jamais vendues ni utilisées à des fins publicitaires.
        </p>
      </section>

      <section>
        <h2>Durées de conservation</h2>
        <ul>
          <li>Données du compte : tant que le compte est actif ; supprimées sur demande de suppression du compte.</li>
          <li>Pièces comptables et de facturation : 10 ans, conformément au Code de commerce.</li>
          <li>Données enregistrées dans ton navigateur : jusqu&apos;à ce que tu les effaces (Profil › Données sur cet appareil).</li>
        </ul>
      </section>

      <section>
        <h2>Cookies et stockage local</h2>
        <p>
          Le site n&apos;utilise aucun cookie publicitaire. Il utilise uniquement des éléments strictement nécessaires : le
          cookie de session lorsque tu es connecté, et le stockage local de ton navigateur pour tes menus. Ces éléments ne
          nécessitent pas de consentement.
        </p>
        <p>
          Mesure d&apos;audience : pour savoir quelles pages sont consultées, le site utilise Vercel Web Analytics. Cet outil
          ne dépose aucun cookie et n&apos;enregistre aucun identifiant persistant : chaque visite est comptée à partir d&apos;une
          empreinte technique renouvelée chaque jour, qui ne permet pas de t&apos;identifier ni de te suivre d&apos;un site à
          l&apos;autre. Seules des statistiques agrégées sont consultées (pages vues, pays, type d&apos;appareil, site
          d&apos;origine). Tu peux t&apos;y opposer en bloquant les scripts de mesure dans ton navigateur ou en nous écrivant.
        </p>
        <p>
          Langue : si tu choisis l&apos;anglais ou le français, un cookie <code>mb-lang</code> mémorise ce choix pendant un an.
          Il ne contient que la langue choisie, n&apos;est transmis à aucun tiers et sert uniquement à afficher le site dans ta
          langue : il ne nécessite pas de consentement.
        </p>
        <p>
          Hors ligne : pour que l&apos;application reste utilisable sans réseau (liste de courses au magasin), ton navigateur
          garde une copie des pages et fichiers du site déjà consultés. Cette copie ne contient aucune donnée de ton compte et
          reste sur ton appareil ; tu peux l&apos;effacer depuis les réglages de ton navigateur.
        </p>
        <p>
          Notifications : uniquement si tu les actives dans Profil › Notifications (consentement). Nous enregistrons alors
          l&apos;adresse technique d&apos;abonnement fournie par ton navigateur, les rappels choisis, la langue et, si tu es
          connecté, le lien avec ton compte. Les notifications sont acheminées par le service de ton navigateur (Google, Apple,
          Mozilla ou Microsoft) et ne contiennent aucune donnée personnelle. Tu peux les désactiver à tout moment depuis ton
          profil ou les réglages de ton appareil : l&apos;abonnement est alors supprimé.
        </p>
      </section>

      <section>
        <h2>Tes droits</h2>
        <p>
          Tu disposes d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de limitation, de portabilité et
          d&apos;opposition, ainsi que du droit de retirer ton consentement à tout moment. Pour les exercer : <ContactEmail />. Une
          réponse t&apos;est apportée dans un délai d&apos;un mois. Tu peux aussi introduire une réclamation auprès de la CNIL
          (cnil.fr).
        </p>
      </section>

      <section>
        <h2>Sécurité</h2>
        <p>
          Les échanges sont chiffrés (HTTPS). Chaque utilisateur n&apos;a accès qu&apos;à ses propres données, grâce à des règles
          d&apos;accès appliquées directement dans la base de données.
        </p>
      </section>
    </LegalPage>
  );
}
