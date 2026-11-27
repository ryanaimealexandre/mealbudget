import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";

/**
 * GET /auth/callback
 * Point de retour des e-mails Supabase (confirmation d'inscription,
 * réinitialisation du mot de passe). Gère les deux formats :
 *  - `?code=…` (flux PKCE)
 *  - `?token_hash=…&type=…` (modèle d'e-mail personnalisé)
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const next = safeNext(url.searchParams.get("next"));
  const supabase = await getServerSupabase();
  if (!supabase) return NextResponse.redirect(new URL("/connexion", url.origin));

  // Supabase signale un lien déjà utilisé ou expiré (souvent : lien ouvert deux fois,
  // ou pré-ouvert par la messagerie). Le compte peut néanmoins être déjà confirmé.
  if (url.searchParams.get("error")) {
    const code = url.searchParams.get("error_code") === "otp_expired" ? "lien-expire" : "lien";
    return NextResponse.redirect(new URL(`/connexion?erreur=${code}`, url.origin));
  }

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  let ok = false;
  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  }

  const target = ok ? next : "/connexion?erreur=lien";
  return NextResponse.redirect(new URL(target, url.origin));
}

/** N'autorise que les redirections internes (évite les redirections ouvertes). */
function safeNext(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/tableau-de-bord";
  return next;
}
