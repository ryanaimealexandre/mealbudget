import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy-session";
import { SITE } from "@/lib/site";

const CANONICAL_HOST = new URL(SITE.url).host;

export async function proxy(request: NextRequest) {
  // En production, une seule adresse : *.vercel.app → domaine principal (mealbudget.eu).
  // Sinon les e-mails (confirmation, mot de passe) renverraient vers l'adresse Vercel.
  const host = request.headers.get("host") ?? "";
  if (
    process.env.VERCEL_ENV === "production" &&
    host.endsWith(".vercel.app") &&
    !CANONICAL_HOST.endsWith(".vercel.app") &&
    !request.nextUrl.pathname.startsWith("/api/")
  ) {
    const target = new URL(request.nextUrl.pathname + request.nextUrl.search, SITE.url);
    return NextResponse.redirect(target, 308);
  }

  // Si Supabase renvoie un lien d'e-mail vers la racine (URL de redirection non
  // autorisée → repli sur la « Site URL »), on le route vers /auth/callback.
  const { pathname, searchParams } = request.nextUrl;
  if (pathname === "/" && (searchParams.has("code") || searchParams.has("token_hash"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/callback";
    return NextResponse.redirect(url);
  }
  return updateSession(request);
}

export const config = {
  matcher: [
    // Toutes les routes sauf les fichiers statiques, les images et le webhook Stripe.
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml|manifest.webmanifest|api/stripe/webhook|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
