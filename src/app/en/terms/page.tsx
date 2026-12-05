import type { Metadata } from "next";
import Link from "next/link";
import { ContactEmailEn, LegalPageEn, LegalValueEn } from "@/components/legal/legal-page-en";
import { LIMITS, OFFERS } from "@/lib/billing/plans";
import { euroEn } from "@/lib/i18n/en/format-en";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms of use and sale",
  alternates: { canonical: "/en/terms", languages: { fr: "/cgu", en: "/en/terms", "x-default": "/cgu" } },
};

export default function TermsPageEn() {
  return (
    <LegalPageEn title="Terms of use and sale" frHref="/cgu">
      <section>
        <h2>1. Purpose</h2>
        <p>
          These terms govern the use of the MealBudget service, an online meal planner that generates meal plans, recipes and
          shopping lists, as well as subscription to the Premium plan. The service is published by{" "}
          <LegalValueEn value={LEGAL.editorName} label="publisher's name" /> (see the{" "}
          <Link href="/en/legal-notice" className="underline">
            legal notice
          </Link>
          ). Using the service or taking out a subscription constitutes acceptance of these terms.
        </p>
      </section>

      <section>
        <h2>2. Access to the service and account</h2>
        <p>
          The service is available free of charge without an account; data is then stored in the browser. Creating an account lets
          you find your data on several devices and is required to subscribe to Premium. The user provides a valid e-mail address
          and keeps their password confidential. They can request deletion of their account at any time at <ContactEmailEn />.
        </p>
      </section>

      <section>
        <h2>3. Nature of the information provided</h2>
        <p>
          Prices shown are <strong>indicative estimated prices</strong> and may differ from in-store prices. Nutritional values are
          approximate. Meal plans do not constitute medical or dietary advice. The user remains responsible for checking the
          composition of products with regard to their allergies and intolerances.
        </p>
      </section>

      <section>
        <h2>4. Plans and prices</h2>
        <ul>
          <li>
            <strong>Free</strong>: {LIMITS.free.generationsPerWeek} meal plan generation and {LIMITS.free.replacementsPerWeek} meal
            swaps per week, shopping list, recipes, history of the last {LIMITS.free.historyWeeks} weeks.
          </li>
          <li>
            <strong>Premium monthly</strong>: {euroEn(OFFERS.monthly.price)} per month; <strong>Premium yearly</strong>:{" "}
            {euroEn(OFFERS.yearly.price)} per year. Premium removes the limits of the free plan.
          </li>
        </ul>
        <p>
          Prices are in euros, all taxes included. <LegalValueEn value={LEGAL.vatMention} label="VAT statement" />. They may change;
          any change is notified before the next renewal and the subscriber can cancel before it applies.
        </p>
      </section>

      <section>
        <h2>5. Subscription, payment and renewal</h2>
        <p>
          Subscriptions are taken out from the Pricing page. Payment is made by card through the secure provider Stripe at the time
          of subscription, then at each renewal. The subscription <strong>renews automatically</strong> for the same period (one
          month or one year) until cancelled. A confirmation and a receipt are sent by e-mail.
        </p>
      </section>

      <section>
        <h2>6. Right of withdrawal</h2>
        <p>
          Consumers normally have 14 days to withdraw. However, Premium gives immediate access to a service and digital content. In
          accordance with Article L221-28 of the French Consumer Code,{" "}
          <strong>the user expressly requests immediate performance and acknowledges losing their right of withdrawal</strong> by
          ticking the box provided for this purpose before payment. Without this agreement, subscription is not possible. This
          agreement is repeated on the payment page and kept with the order.
        </p>
      </section>

      <section>
        <h2>7. Cancellation</h2>
        <p>
          Subscribers can cancel at any time, free of charge, from Profile › Manage my subscription. Cancellation takes effect at
          the end of the period already paid: Premium remains available until that date, then the account returns to the free plan.
          Periods already started are not refunded. Meal plans and shopping lists remain accessible.
        </p>
      </section>

      <section>
        <h2>7a. Referral program</h2>
        <p>
          Each account has a personal referral link (Referral page). A person who creates an account with this link (the
          &quot;referee&quot;) and has never subscribed before gets the first month of the monthly Premium plan free; a payment
          method is required and the subscription then renews at the normal price unless cancelled before the free month ends.
        </p>
        <p>
          When the referee pays their first paid invoice, the referrer receives a credit worth one month of the monthly plan
          (€3.99), deducted from their next invoices. If the referrer is not subscribed, the credit is kept and applied as soon as
          they subscribe. The credit is neither refundable nor exchangeable for cash. Rewards are limited to 12 months per year
          per referrer. Self-referral, fake accounts or any abuse will cancel the benefits. MealBudget may change or end the
          program at any time, without affecting benefits already earned.
        </p>
      </section>

      <section>
        <h2>8. Availability and liability</h2>
        <p>
          The publisher strives to keep the service available at all times but cannot guarantee it will be uninterrupted
          (maintenance, provider incident). The publisher cannot be held liable for differences between indicative and actual prices,
          or for the use of recipes without checking the composition of products.
        </p>
      </section>

      <section>
        <h2>9. Personal data</h2>
        <p>
          Data processing is described in the{" "}
          <Link href="/en/privacy" className="underline">
            privacy policy
          </Link>
          .
        </p>
      </section>

      <section>
        <h2>10. Complaints and mediation</h2>
        <p>
          Any complaint can be sent to <ContactEmailEn />. If a dispute is not resolved, consumers can use the consumer mediator free
          of charge: <LegalValueEn value={LEGAL.mediator} label="mediator's name and website" />.
        </p>
      </section>

      <section>
        <h2>11. Changes and governing law</h2>
        <p>
          These terms may be amended; the applicable version is the one in force on the date of use or renewal. They are governed by
          French law. Failing an amicable resolution, disputes fall under the jurisdiction of the competent courts under ordinary
          rules of law.
        </p>
      </section>
    </LegalPageEn>
  );
}
