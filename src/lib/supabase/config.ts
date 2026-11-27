/**
 * Configuration Supabase.
 *
 * L'application fonctionne SANS Supabase (mode local : données enregistrées
 * dans le navigateur). Dès que les variables ci-dessous sont définies, les
 * comptes utilisateurs et la synchronisation des menus s'activent.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return SUPABASE_URL.startsWith("http") && SUPABASE_KEY.length > 20;
}
