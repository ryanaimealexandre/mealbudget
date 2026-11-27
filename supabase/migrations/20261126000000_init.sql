-- ════════════════════════════════════════════════════════════════════════
-- MealBudget — schéma initial
--
-- Principes de sécurité :
--  * RLS activée sur TOUTES les tables.
--  * Les données utilisateur ne sont lisibles / modifiables que par leur
--    propriétaire (user_id = auth.uid()).
--  * Le catalogue (recettes, ingrédients) est en lecture seule publique.
--  * Les abonnements ne sont modifiables que par le serveur (clé service
--    role, utilisée par le webhook Stripe), jamais par l'utilisateur.
--  * Les compteurs d'usage (offre gratuite) sont en insertion seule : un
--    utilisateur ne peut pas les effacer pour contourner les limites.
-- ════════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ───────────────────────── Utilisateurs ─────────────────────────

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text check (char_length(display_name) <= 80),
  created_at timestamptz not null default now()
);

create table public.user_preferences (
  user_id uuid primary key references public.users (id) on delete cascade,
  preferences jsonb not null default '{}'::jsonb,
  price_overrides jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Création automatique du profil à l'inscription.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email) values (new.id, new.email) on conflict (id) do nothing;
  insert into public.user_preferences (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── Catalogue ─────────────────────────

create table public.ingredients (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  category text not null,
  unit text not null check (unit in ('g', 'ml', 'pc')),
  pack_size numeric(10, 2) not null check (pack_size > 0),
  pack_label text not null,
  -- Prix INDICATIF (estimation), jamais présenté comme un prix réel.
  indicative_price numeric(8, 2) not null check (indicative_price >= 0),
  kcal numeric(8, 2) not null default 0 check (kcal >= 0),
  origin text not null check (origin in ('vegetal', 'laitier', 'oeuf', 'poisson', 'viande', 'porc')),
  allergens text[] not null default '{}',
  storage text not null check (storage in ('placard', 'frais', 'surgele')),
  perishable boolean not null default false,
  pantry boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.recipes (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  slug text not null unique,
  name text not null,
  description text not null,
  kind text not null check (kind in ('petit-dejeuner', 'plat')),
  emoji text,
  hue smallint check (hue between 0 and 360),
  prep_minutes smallint not null check (prep_minutes > 0),
  difficulty smallint not null check (difficulty between 1 and 3),
  equipment text[] not null default '{}',
  steps text[] not null,
  meal_prep boolean not null default false,
  tips text,
  updated_at timestamptz not null default now()
);

create table public.recipe_ingredients (
  recipe_id text not null references public.recipes (id) on delete cascade,
  ingredient_id text not null references public.ingredients (id) on delete restrict,
  qty numeric(10, 2) not null check (qty > 0),
  optional boolean not null default false,
  primary key (recipe_id, ingredient_id)
);
create index recipe_ingredients_ingredient_idx on public.recipe_ingredients (ingredient_id);
create index recipes_kind_idx on public.recipes (kind);

-- ───────────────────────── Menus ─────────────────────────

create table public.weekly_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  week_start date not null,
  input jsonb not null,
  seed integer not null,
  budget numeric(8, 2) not null check (budget >= 0),
  people smallint not null check (people between 1 and 8),
  shopping_total numeric(8, 2) not null default 0 check (shopping_total >= 0),
  meals_total numeric(8, 2) not null default 0 check (meals_total >= 0),
  created_at timestamptz not null default now()
);
create index weekly_plans_user_created_idx on public.weekly_plans (user_id, created_at desc);

create table public.planned_meals (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.weekly_plans (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  day smallint not null check (day between 0 and 6),
  slot text not null check (slot in ('petit-dejeuner', 'dejeuner', 'diner')),
  recipe_id text not null references public.recipes (id),
  servings smallint not null check (servings between 1 and 8),
  unique (plan_id, day, slot)
);
create index planned_meals_plan_idx on public.planned_meals (plan_id);
create index planned_meals_user_idx on public.planned_meals (user_id);

-- ───────────────────────── Listes de courses ─────────────────────────

create table public.shopping_lists (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null unique references public.weekly_plans (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index shopping_lists_user_idx on public.shopping_lists (user_id);

create table public.shopping_list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.shopping_lists (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  ingredient_id text not null references public.ingredients (id),
  needed_qty numeric(10, 2) not null check (needed_qty >= 0),
  packs integer not null check (packs >= 0),
  packs_override integer check (packs_override between 0 and 99),
  pack_price numeric(8, 2) not null check (pack_price >= 0),
  checked boolean not null default false,
  removed boolean not null default false,
  unique (list_id, ingredient_id)
);
create index shopping_list_items_list_idx on public.shopping_list_items (list_id);
create index shopping_list_items_user_idx on public.shopping_list_items (user_id);

-- ───────────────────────── Abonnements & usage ─────────────────────────

create table public.subscriptions (
  user_id uuid primary key references public.users (id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  status text not null,
  price_id text,
  offer text check (offer in ('monthly', 'yearly')),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Journal d'usage (limites de l'offre gratuite) : insertion seule.
create table public.usage_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.users (id) on delete cascade,
  kind text not null check (kind in ('generation', 'replacement')),
  created_at timestamptz not null default now()
);
create index usage_events_user_kind_idx on public.usage_events (user_id, kind, created_at desc);

-- ════════════════════════ Row Level Security ════════════════════════

alter table public.users enable row level security;
alter table public.user_preferences enable row level security;
alter table public.ingredients enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.weekly_plans enable row level security;
alter table public.planned_meals enable row level security;
alter table public.shopping_lists enable row level security;
alter table public.shopping_list_items enable row level security;
alter table public.subscriptions enable row level security;
alter table public.usage_events enable row level security;

-- Profil
create policy "users: lecture de son profil" on public.users
  for select to authenticated using (id = (select auth.uid()));
create policy "users: modification de son profil" on public.users
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Préférences
create policy "prefs: lecture" on public.user_preferences
  for select to authenticated using (user_id = (select auth.uid()));
create policy "prefs: création" on public.user_preferences
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "prefs: modification" on public.user_preferences
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Catalogue : lecture publique, aucune écriture côté client
create policy "ingredients: lecture publique" on public.ingredients for select to anon, authenticated using (true);
create policy "recipes: lecture publique" on public.recipes for select to anon, authenticated using (true);
create policy "recipe_ingredients: lecture publique" on public.recipe_ingredients for select to anon, authenticated using (true);

-- Menus
create policy "plans: lecture" on public.weekly_plans
  for select to authenticated using (user_id = (select auth.uid()));
create policy "plans: création" on public.weekly_plans
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "plans: modification" on public.weekly_plans
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "plans: suppression" on public.weekly_plans
  for delete to authenticated using (user_id = (select auth.uid()));

-- Repas : appartiennent à l'utilisateur ET à un plan de l'utilisateur
create policy "meals: lecture" on public.planned_meals
  for select to authenticated using (user_id = (select auth.uid()));
create policy "meals: création" on public.planned_meals
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.weekly_plans p where p.id = plan_id and p.user_id = (select auth.uid()))
  );
create policy "meals: modification" on public.planned_meals
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "meals: suppression" on public.planned_meals
  for delete to authenticated using (user_id = (select auth.uid()));

-- Listes de courses
create policy "lists: lecture" on public.shopping_lists
  for select to authenticated using (user_id = (select auth.uid()));
create policy "lists: création" on public.shopping_lists
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.weekly_plans p where p.id = plan_id and p.user_id = (select auth.uid()))
  );
create policy "lists: modification" on public.shopping_lists
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "lists: suppression" on public.shopping_lists
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "items: lecture" on public.shopping_list_items
  for select to authenticated using (user_id = (select auth.uid()));
create policy "items: création" on public.shopping_list_items
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.shopping_lists l where l.id = list_id and l.user_id = (select auth.uid()))
  );
create policy "items: modification" on public.shopping_list_items
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "items: suppression" on public.shopping_list_items
  for delete to authenticated using (user_id = (select auth.uid()));

-- Abonnements : lecture de sa ligne uniquement (écriture réservée au service role)
create policy "subscriptions: lecture" on public.subscriptions
  for select to authenticated using (user_id = (select auth.uid()));

-- Usage : lecture et insertion de ses propres événements, jamais de suppression
create policy "usage: lecture" on public.usage_events
  for select to authenticated using (user_id = (select auth.uid()));
create policy "usage: insertion" on public.usage_events
  for insert to authenticated with check (user_id = (select auth.uid()));

-- Défense en profondeur : aucun accès anonyme aux données utilisateur
revoke all on public.users, public.user_preferences, public.weekly_plans, public.planned_meals,
  public.shopping_lists, public.shopping_list_items, public.subscriptions, public.usage_events from anon;
revoke insert, update, delete on public.ingredients, public.recipes, public.recipe_ingredients from anon, authenticated;
revoke insert, update, delete on public.subscriptions from authenticated;
revoke update, delete on public.usage_events from authenticated;
