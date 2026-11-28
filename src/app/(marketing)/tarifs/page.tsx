import type { Metadata } from "next";
import { Faq } from "@/components/marketing/faq";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { isStripeConfigured } from "@/lib/stripe/config";

export const metadata: Metadata = {
  title: "Tarifs : gratuit ou Premium à 3,99 €/mois",
  description:
    "MealBudget est gratuit pour 1 menu par semaine. Premium à 3,99 €/mois ou 29,99 €/an : générations illimitées, remplacement intelligent et historique complet.",
  alternates: { canonical: "/tarifs", languages: { "fr-FR": "/tarifs", en: "/en/pricing" } },
};

const FAQ = [
  {
    q: "Puis-je annuler à tout moment ?",
    a: "Oui. L'abonnement se gère depuis ton profil via le portail de paiement sécurisé : la résiliation prend effet à la fin de la période en cours.",
  },
  {
    q: "Le paiement est-il sécurisé ?",
    a: "Les paiements sont traités par Stripe. MealBudget ne voit ni ne stocke jamais tes coordonnées bancaires.",
  },
  {
    q: "Que se passe-t-il à la fin de mon abonnement ?",
    a: "Tu repasses sur l'offre gratuite. Tes menus et ta liste de courses restent accessibles.",
  },
  {
    q: "Faut-il un compte pour passer Premium ?",
    a: "Oui, l'abonnement est rattaché à ton compte pour fonctionner sur tous tes appareils.",
  },
];

export default function PricingPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-semibold sm:text-5xl">Des tarifs à la hauteur de ton budget</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Commence gratuitement. Passe Premium pour planifier sans limite, pour moins cher qu&apos;un sandwich par mois.
        </p>
      </div>
      <div className="mt-12">
        <PricingCards paymentsEnabled={isStripeConfigured()} locale="fr" />
      </div>
      <div className="mx-auto mt-16 max-w-2xl">
        <h2 className="mb-6 text-2xl font-semibold">Questions sur l&apos;abonnement</h2>
        <Faq items={FAQ} />
      </div>
    </div>
  );
}
