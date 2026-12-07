import "server-only";

import type { User } from "@supabase/supabase-js";

/**
 * Comptes autorisés à relire les propositions de recettes : adresses listées dans la
 * variable d'environnement ADMIN_EMAILS (séparées par des virgules). Vide = personne.
 */
export function isAdmin(user: Pick<User, "email" | "email_confirmed_at"> | null | undefined): boolean {
  if (!user?.email || !user.email_confirmed_at) return false;
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(user.email.toLowerCase());
}
