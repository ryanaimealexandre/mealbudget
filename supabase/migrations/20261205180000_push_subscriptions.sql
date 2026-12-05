-- ════════════════════════════════════════════════════════════════════════
-- Notifications push (application installée), sur inscription uniquement.
-- Un abonnement = un navigateur / téléphone. Aucune donnée n'est lue
-- directement depuis le navigateur : seules les routes serveur (service role)
-- y accèdent. Le compte est facultatif (user_id null pour un visiteur).
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique check (endpoint like 'https://%' and char_length(endpoint) <= 1000),
  p256dh text not null check (char_length(p256dh) <= 200),
  auth text not null check (char_length(auth) <= 100),
  user_id uuid references public.users (id) on delete cascade,
  topics text[] not null default '{}' check (topics <@ array['menu', 'ticket']::text[]),
  locale text not null default 'fr' check (locale in ('fr', 'en')),
  created_at timestamptz not null default now(),
  last_sent_at timestamptz
);

create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);
create index if not exists push_subscriptions_topics_idx on public.push_subscriptions using gin (topics);

alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;
