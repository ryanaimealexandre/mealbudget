import type { Metadata } from "next";
import Link from "next/link";
import { ContactEmail, LegalPage, LegalValue } from "@/components/legal/legal-page";
import { HOSTING, LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Mentions légales", alternates: { canonical: "/mentions-legales", languages: { fr: "/mentions-legales", en: "/en/legal-notice", "x-default": "/mentions-legales" } } };

export default function LegalNoticePage() {
  return (
    <LegalPage title="Mentions légales">
      <section>
        <h2>Éditeur du site</h2>
        <p>
          Le site MealBudget est édité par <LegalValue value={LEGAL.editorName} label="nom et prénom de l'éditeur" />,{" "}
          {LEGAL.legalForm.toLowerCase()}, immatriculé sous le numéro SIREN <LegalValue value={LEGAL.siren} label="SIREN" />.
        </p>
        <p>
          Adresse : <LegalValue value={LEGAL.address} label="adresse postale ou de domiciliation" />.
          <br />
          Contact : <ContactEmail />.
        </p>
        <p>
          Directeur de la publication : <LegalValue value={LEGAL.editorName} label="nom du directeur de la publication" />.
        </p>
      </section>
      <section>
        <h2>Hébergement</h2>
        <ul>
          <li>Site : {HOSTING.site}.</li>
          <li>Données des comptes : {HOSTING.data}.</li>
          <li>Paiements : {HOSTING.payments}.</li>
        </ul>
      </section>
      <section>
        <h2>Prix, nutrition et allergènes</h2>
        <p>
          Les prix affichés dans les menus et listes de courses sont des <strong>prix indicatifs estimés</strong>, non issus d&apos;un
          relevé en magasin ; ils n&apos;ont aucune valeur contractuelle. Les calories sont des approximations. Les informations sur
          les allergènes sont fournies à titre indicatif : vérifie toujours la composition sur l&apos;étiquette des produits.
          MealBudget ne fournit pas de conseil médical ou diététique.
        </p>
      </section>
      <section>
        <h2>Propriété intellectuelle</h2>
        <p>
          Les textes, recettes, illustrations, logiciels et éléments graphiques du site sont protégés par le droit d&apos;auteur.
          Toute reproduction ou réutilisation sans autorisation préalable est interdite.
        </p>
      </section>
      <section>
        <h2>Données personnelles</h2>
        <p>
          Le traitement de tes données est décrit dans la <Link href="/confidentialite" className="underline">politique de confidentialité</Link>.
          Les conditions d&apos;utilisation et de vente sont disponibles <Link href="/cgu" className="underline">ici</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
