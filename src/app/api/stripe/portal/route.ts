import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { absoluteUrl } from "@/lib/site";
import { getStripe } from "@/lib/stripe/server";
import { getCurrentUser } from "@/lib/supabase/server";

/** POST /api/stripe/portal : ouvre le portail client Stripe (gérer / résilier l'abonnement). */
export async function POST(req: Request) {
  const stripe = getStripe();
  if (!stripe) return jsonError(503, "Les paiements ne sont pas encore activés sur ce site.", "payments_disabled");
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");

  const { data } = await session.supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", session.user.id)
    .maybeSingle();
  if (!data?.stripe_customer_id) return jsonError(404, "Aucun abonnement trouvé.", "not_found");

  const portal = await stripe.billingPortal.sessions.create({
    customer: data.stripe_customer_id,
    return_url: absoluteUrl("/profil?portail=retour"),
    locale: (await requestedLocale(req)) === "en" ? "en" : "fr",
  });
  return NextResponse.json({ url: portal.url });
}

async function requestedLocale(req: Request): Promise<string | undefined> {
  try {
    const body = (await req.json()) as { locale?: unknown };
    return typeof body.locale === "string" ? body.locale : undefined;
  } catch {
    return undefined;
  }
}
