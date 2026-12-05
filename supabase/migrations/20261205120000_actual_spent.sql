-- Montant réellement payé en caisse pour un menu (saisi par l'utilisateur après ses courses).
alter table public.weekly_plans
  add column if not exists actual_spent numeric(8, 2) check (actual_spent is null or (actual_spent >= 0 and actual_spent <= 10000));
