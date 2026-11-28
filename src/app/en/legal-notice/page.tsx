import type { Metadata } from "next";
import Link from "next/link";
import { ContactEmailEn, LEGAL_FORM_EN, LegalPageEn, LegalValueEn } from "@/components/legal/legal-page-en";
import { HOSTING_EN, LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Legal notice",
  alternates: { canonical: "/en/legal-notice", languages: { fr: "/mentions-legales", en: "/en/legal-notice", "x-default": "/mentions-legales" } },
};

export default function LegalNoticePageEn() {
  return (
    <LegalPageEn title="Legal notice" frHref="/mentions-legales">
      <section>
        <h2>Website publisher</h2>
        <p>
          The MealBudget website is published by <LegalValueEn value={LEGAL.editorName} label="publisher's full name" />,{" "}
          {LEGAL_FORM_EN}, registered under SIREN number <LegalValueEn value={LEGAL.siren} label="SIREN" />.
        </p>
        <p>
          Address: <LegalValueEn value={LEGAL.address} label="postal or registered address" />.
          <br />
          Contact: <ContactEmailEn />.
        </p>
        <p>
          Publication director: <LegalValueEn value={LEGAL.editorName} label="name of the publication director" />.
        </p>
      </section>
      <section>
        <h2>Hosting</h2>
        <ul>
          <li>Website: {HOSTING_EN.site}.</li>
          <li>Account data: {HOSTING_EN.data}.</li>
          <li>Payments: {HOSTING_EN.payments}.</li>
        </ul>
      </section>
      <section>
        <h2>Prices, nutrition and allergens</h2>
        <p>
          Prices shown in meal plans and shopping lists are <strong>indicative estimated prices</strong>, not taken from in-store
          price checks; they have no contractual value. Calories are approximations. Allergen information is provided for
          guidance only: always check the composition on the product label. MealBudget does not provide medical or dietary advice.
        </p>
      </section>
      <section>
        <h2>Intellectual property</h2>
        <p>
          The texts, recipes, illustrations, software and graphic elements of the website are protected by copyright. Any
          reproduction or reuse without prior authorisation is prohibited.
        </p>
      </section>
      <section>
        <h2>Personal data</h2>
        <p>
          How your data is processed is described in the{" "}
          <Link href="/en/privacy" className="underline">
            privacy policy
          </Link>
          . The terms of use and sale are available{" "}
          <Link href="/en/terms" className="underline">
            here
          </Link>
          .
        </p>
      </section>
    </LegalPageEn>
  );
}
