import type { Metadata } from "next";
import { Faq } from "@/components/marketing/faq";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { isStripeConfigured } from "@/lib/stripe/config";

export const metadata: Metadata = {
  title: "Pricing: free or Premium at €3.99/month",
  description:
    "MealBudget is free for 1 meal plan a week. Premium is €3.99/month or €29.99/year: unlimited plans, smart meal swaps and full history.",
  alternates: { canonical: "/en/pricing", languages: { "fr-FR": "/tarifs", en: "/en/pricing" } },
};

const FAQ = [
  {
    q: "Can I cancel at any time?",
    a: "Yes. You manage your subscription from your profile through the secure payment portal: cancellation takes effect at the end of the current period.",
  },
  {
    q: "Is payment secure?",
    a: "Payments are processed by Stripe. MealBudget never sees or stores your card details.",
  },
  {
    q: "What happens when my subscription ends?",
    a: "You go back to the free plan. Your meal plans and shopping list stay available.",
  },
  {
    q: "Do I need an account to go Premium?",
    a: "Yes, the subscription is linked to your account so it works on all your devices.",
  },
];

export default function PricingPageEn() {
  return (
    <div className="container-page py-12 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-semibold sm:text-5xl">Pricing that fits your budget</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Start for free. Go Premium to plan without limits, for less than a sandwich a month.
        </p>
      </div>
      <div className="mt-12">
        <PricingCards paymentsEnabled={isStripeConfigured()} locale="en" />
      </div>
      <div className="mx-auto mt-16 max-w-2xl">
        <h2 className="mb-6 text-2xl font-semibold">Subscription questions</h2>
        <Faq items={FAQ} />
      </div>
    </div>
  );
}
