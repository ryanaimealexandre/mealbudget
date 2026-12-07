-- ════════════════════════════════════════════════════════════════════════
-- Mes recettes (privées), propositions à la communauté, partage des frais.
-- ════════════════════════════════════════════════════════════════════════

-- ───────────────────────── Recettes personnelles ─────────────────────────
-- Un repas peut désormais pointer vers une recette perso (« perso-xxxxxxxxxx »),
-- dont la définition complète voyage dans weekly_plans.input (customRecipes).
-- La clé étrangère vers le catalogue public est remplacée par un contrôle de format.
alter table public.planned_meals drop constraint if exists planned_meals_recipe_id_fkey;
alter table public.planned_meals drop constraint if exists planned_meals_recipe_id_format;
alter table public.planned_meals
  add constraint planned_meals_recipe_id_format check (recipe_id ~ '^[a-z0-9-]{1,80}$');

-- Recettes perso et partage des frais, synchronisés entre appareils.
-- Les politiques RLS existantes de user_preferences (sa propre ligne) s'appliquent.
alter table public.user_preferences
  add column if not exists custom_recipes jsonb not null default '[]'::jsonb,
  add column if not exists expense_sharing jsonb not null default '{}'::jsonb;

alter table public.user_preferences drop constraint if exists user_preferences_custom_recipes_valid;
alter table public.user_preferences
  add constraint user_preferences_custom_recipes_valid
  check (jsonb_typeof(custom_recipes) = 'array' and jsonb_array_length(custom_recipes) <= 30 and pg_column_size(custom_recipes) <= 200000);

alter table public.user_preferences drop constraint if exists user_preferences_expense_sharing_valid;
alter table public.user_preferences
  add constraint user_preferences_expense_sharing_valid
  check (jsonb_typeof(expense_sharing) = 'object' and pg_column_size(expense_sharing) <= 200000);

-- ───────────────────────── Propositions à la communauté ─────────────────────────
-- File de validation : une recette perso proposée n'entre dans le catalogue public
-- qu'après relecture manuelle. Écriture réservée au serveur (validation + modération).
create table if not exists public.recipe_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  recipe_id text not null check (recipe_id ~ '^perso-[a-z0-9]{10}$'),
  recipe jsonb not null check (jsonb_typeof(recipe) = 'object' and pg_column_size(recipe) <= 20000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note text check (review_note is null or char_length(review_note) <= 500),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (user_id, recipe_id)
);
create index if not exists recipe_submissions_status_idx on public.recipe_submissions (status, created_at);

alter table public.recipe_submissions enable row level security;

drop policy if exists "recipe_submissions: lecture de ses propositions" on public.recipe_submissions;
create policy "recipe_submissions: lecture de ses propositions" on public.recipe_submissions
  for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.recipe_submissions from anon;
revoke insert, update, delete, truncate, references, trigger on public.recipe_submissions from authenticated;
