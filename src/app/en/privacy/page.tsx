import type { Metadata } from "next";
import { ContactEmailEn, LEGAL_FORM_EN, LegalPageEn, LegalValueEn } from "@/components/legal/legal-page-en";
import { HOSTING_EN, LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy policy",
  alternates: { canonical: "/en/privacy", languages: { fr: "/confidentialite", en: "/en/privacy", "x-default": "/confidentialite" } },
};

export default function PrivacyPageEn() {
  return (
    <LegalPageEn title="Privacy policy" frHref="/confidentialite">
      <section>
        <h2>Data controller</h2>
        <p>
          <LegalValueEn value={LEGAL.editorName} label="publisher's name" />, {LEGAL_FORM_EN},{" "}
          <LegalValueEn value={LEGAL.address} label="address" />. Contact for any question about your data: <ContactEmailEn />.
        </p>
      </section>

      <section>
        <h2>Data processed and purposes</h2>
        <ul>
          <li>
            <strong>Without an account.</strong> Your meal plans, shopping lists, preferences and custom prices are stored only in
            your browser&apos;s local storage. To calculate a plan, your criteria (budget, equipment, diet, allergies…) are sent
            to the server for the duration of the calculation, without being kept.
          </li>
          <li>
            <strong>With an account.</strong> E-mail address and password (encrypted by our authentication provider), food
            profile, meal plans, shopping lists, custom prices, favourite recipes and usage counters for the free plan. Purpose: to
            provide the service and let you find your data on all your devices.
          </li>
          <li>
            <strong>Allergies and diet.</strong> This information is optional: you choose to enter it, and it is used only to
            exclude recipes. You can remove it at any time from your profile.
          </li>
          <li>
            <strong>Subscription.</strong> Payment is processed by Stripe. We keep the Stripe customer ID, the plan subscribed to,
            and the status and end date of the subscription. We never see or store your bank details.
          </li>
          <li>
            <strong>Shared shopping list.</strong> If you create a share link, anyone with the link can see the list (products,
            quantities, estimated prices) and tick items, without seeing your e-mail address. You can turn the link off at any time.
          </li>
          <li>
            <strong>Referral program.</strong> We store your referral code, the link between referrer and referee and the reward
            status. Referrers only see how many friends signed up and subscribed, never who they are.
          </li>
        </ul>
      </section>

      <section>
        <h2>Legal bases</h2>
        <ul>
          <li>Performance of the contract: account creation, provision of the service, subscription management.</li>
          <li>Consent: allergy and diet information, which you enter voluntarily.</li>
          <li>Legal obligation: retention of billing data.</li>
          <li>Legitimate interest: security of the service and abuse prevention (rate limiting).</li>
        </ul>
      </section>

      <section>
        <h2>Recipients and processors</h2>
        <ul>
          <li>{HOSTING_EN.data}: accounts and application data.</li>
          <li>{HOSTING_EN.site}: website hosting and audience measurement (Vercel Web Analytics).</li>
          <li>{HOSTING_EN.payments}: payments, as data controller for its own obligations.</li>
        </ul>
        <p>
          Some providers are established outside the European Union; any transfers are covered by the safeguards provided by the
          GDPR (European Commission standard contractual clauses or adequacy decision). Your data is never sold or used for
          advertising.
        </p>
      </section>

      <section>
        <h2>Retention periods</h2>
        <ul>
          <li>Account data: as long as the account is active; deleted when you request deletion of your account.</li>
          <li>Accounting and billing records: 10 years, in accordance with the French Commercial Code.</li>
          <li>Data stored in your browser: until you delete it (Profile › Data on this device).</li>
        </ul>
      </section>

      <section>
        <h2>Cookies and local storage</h2>
        <p>
          The website uses no advertising cookies. It only uses strictly necessary elements: the session cookie when you are signed
          in, and your browser&apos;s local storage for your meal plans. These do not require consent.
        </p>
        <p>
          Audience measurement: to know which pages are viewed, the website uses Vercel Web Analytics. This tool sets no cookie and
          records no persistent identifier: each visit is counted from a technical fingerprint renewed every day, which cannot
          identify you or track you from one site to another. Only aggregated statistics are viewed (page views, country, device
          type, referring site). You can object by blocking measurement scripts in your browser or by writing to us.
        </p>
        <p>
          Language: if you choose English or French, an <code>mb-lang</code> cookie remembers this choice for one year. It
          only contains the chosen language, is not shared with any third party and is only used to show the website in your
          language: it does not require consent.
        </p>
        <p>
          Offline use: so the app keeps working without signal (shopping list in the shop), your browser keeps a copy of the
          pages and files of the website you have already visited. This copy contains no account data and stays on your device;
          you can clear it from your browser settings.
        </p>
        <p>
          Notifications: only if you turn them on in Profile › Notifications (consent). We then store the technical
          subscription address provided by your browser, the reminders you chose, your language and, if you are signed in, the
          link to your account. Notifications are delivered by your browser&apos;s service (Google, Apple, Mozilla or Microsoft)
          and contain no personal data. You can turn them off at any time from your profile or your device settings: the
          subscription is then deleted.
        </p>
      </section>

      <section>
        <h2>Your rights</h2>
        <p>
          You have the right of access, rectification, erasure, restriction, portability and objection, as well as the right to
          withdraw your consent at any time. To exercise them: <ContactEmailEn />. You will receive a reply within one month. You
          can also lodge a complaint with the CNIL, the French data protection authority (cnil.fr).
        </p>
      </section>

      <section>
        <h2>Security</h2>
        <p>
          Communications are encrypted (HTTPS). Each user only has access to their own data, thanks to access rules enforced
          directly in the database.
        </p>
      </section>
    </LegalPageEn>
  );
}
