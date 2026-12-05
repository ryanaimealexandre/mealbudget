-- ════════════════════════════════════════════════════════════════════════
-- Rappel du dimanche, liste de courses partagée, parrainage.
-- ════════════════════════════════════════════════════════════════════════

-- ───────────────────────── Rappel du dimanche ─────────────────────────
-- Désactivé par défaut : l'utilisateur doit l'activer lui-même (consentement).
-- `reminder_token` sert au lien de désinscription contenu dans l'e-mail.
alter table public.user_preferences
  add column if not exists weekly_reminder boolean not null default false,
  add column if not exists locale text not null default 'fr' check (locale in ('fr', 'en')),
  add column if not exists reminder_token uuid not null default gen_random_uuid(),
  add column if not exists reminder_last_sent_at timestamptz;

create unique index if not exists user_preferences_reminder_token_idx on public.user_preferences (reminder_token);
create index if not exists user_preferences_weekly_reminder_idx on public.user_preferences (weekly_reminder) where weekly_reminder;

-- ───────────────────────── Liste de courses partagée ─────────────────────────
-- Jeton secret du lien de partage (null = non partagée). La page publique y accède
-- côté serveur uniquement (clé service role), jamais directement depuis le navigateur.
alter table public.shopping_lists
  add column if not exists share_token text unique check (share_token is null or char_length(share_token) between 20 and 64);

-- ───────────────────────── Parrainage ─────────────────────────
create table if not exists public.referral_codes (
  user_id uuid primary key references public.users (id) on delete cascade,
  code text not null unique check (code ~ '^[A-Z0-9]{6,12}$'),
  created_at timestamptz not null default now()
);

-- Un filleul n'a qu'un parrain. `reward_status` :
--   pending  : inscrit, n'a pas encore payé ;
--   earned   : a payé, le mois offert attend que le parrain ait un compte de paiement ;
--   credited : mois offert crédité au parrain (solde Stripe) ;
--   capped   : plafond annuel de récompenses atteint.
create table if not exists public.referrals (
  referred_id uuid primary key references public.users (id) on delete cascade,
  referrer_id uuid not null references public.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  reward_status text not null default 'pending' check (reward_status in ('pending', 'earned', 'credited', 'capped')),
  rewarded_at timestamptz,
  check (referred_id <> referrer_id)
);
create index if not exists referrals_referrer_idx on public.referrals (referrer_id);

alter table public.referral_codes enable row level security;
alter table public.referrals enable row level security;

create policy "referral_codes: lecture de son code" on public.referral_codes
  for select to authenticated using (user_id = (select auth.uid()));
create policy "referrals: lecture (parrain ou filleul)" on public.referrals
  for select to authenticated using (referrer_id = (select auth.uid()) or referred_id = (select auth.uid()));

-- Écriture réservée au serveur (trigger d'inscription, webhook Stripe).
revoke all on public.referral_codes, public.referrals from anon;
revoke insert, update, delete on public.referral_codes, public.referrals from authenticated;

-- Code lisible (sans 0/O ni 1/I), unique.
create or replace function public.new_referral_code()
returns text
language plpgsql
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code text;
begin
  loop
    v_code := '';
    for i in 1..8 loop
      v_code := v_code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.referral_codes rc where rc.code = v_code);
  end loop;
  return v_code;
end;
$$;

-- Inscription : profil, préférences, code de parrainage, et lien avec le parrain
-- si un code a été transmis (métadonnée `referral_code` de l'inscription).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ref text;
  v_referrer uuid;
begin
  insert into public.users (id, email) values (new.id, new.email) on conflict (id) do nothing;
  insert into public.user_preferences (user_id) values (new.id) on conflict (user_id) do nothing;
  insert into public.referral_codes (user_id, code) values (new.id, public.new_referral_code()) on conflict (user_id) do nothing;

  v_ref := upper(btrim(coalesce(new.raw_user_meta_data ->> 'referral_code', '')));
  if v_ref ~ '^[A-Z0-9]{6,12}$' then
    select rc.user_id into v_referrer from public.referral_codes rc where rc.code = v_ref;
    if v_referrer is not null and v_referrer <> new.id then
      insert into public.referrals (referred_id, referrer_id) values (new.id, v_referrer) on conflict (referred_id) do nothing;
    end if;
  end if;
  return new;
end;
$$;

-- Codes pour les comptes existants.
insert into public.referral_codes (user_id, code)
select u.id, public.new_referral_code() from public.users u
where not exists (select 1 from public.referral_codes rc where rc.user_id = u.id);

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.new_referral_code() from public, anon, authenticated;
