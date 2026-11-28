-- Recettes favorites de l'utilisateur (identifiants du catalogue), synchronisées entre appareils.
-- Les politiques RLS existantes de user_preferences (lecture/écriture de sa propre ligne) s'appliquent.
alter table public.user_preferences
  add column if not exists favorite_recipes text[] not null default '{}'::text[];

alter table public.user_preferences
  add constraint user_preferences_favorite_recipes_max
  check (cardinality(favorite_recipes) <= 200);
