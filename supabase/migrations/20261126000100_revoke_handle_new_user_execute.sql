-- La fonction du trigger d'inscription ne doit pas être appelable via l'API (RPC).
revoke execute on function public.handle_new_user() from public, anon, authenticated;
