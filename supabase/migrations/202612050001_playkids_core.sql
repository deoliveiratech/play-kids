-- PlayKids remote data model. Child data is private to the authenticated family owner.
-- The local IndexedDB remains the app's active store until an explicit sync flow is added.

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.family_settings (
  family_id uuid primary key references public.families(id) on delete cascade,
  daily_minutes integer not null default 60 check (daily_minutes between 10 and 300),
  session_minutes integer not null default 30 check (session_minutes between 5 and 120),
  limits_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.child_profiles (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 60),
  age smallint not null check (age between 1 and 18),
  avatar text not null,
  theme text not null default 'peach',
  enabled_games text[] not null default '{}',
  sound_enabled boolean not null default true,
  volume smallint not null default 65 check (volume between 0 and 100),
  voice_uri text check (voice_uri is null or char_length(voice_uri) <= 512),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (family_id, id)
);

create table if not exists public.activity_events (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.child_profiles(id) on delete cascade,
  game_id text not null check (game_id in ('shapes','animals','coloring','math','maze','robot','knowledge','flags','cities')),
  occurred_at timestamptz not null default now(),
  detail text not null default '' check (char_length(detail) <= 2000)
);
create index if not exists activity_events_profile_time_idx
  on public.activity_events(profile_id, occurred_at desc);

create table if not exists public.game_achievements (
  profile_id uuid not null references public.child_profiles(id) on delete cascade,
  game_id text not null check (game_id in ('shapes','animals','coloring','math','maze','robot','knowledge','flags','cities')),
  achieved_at timestamptz not null default now(),
  primary key (profile_id, game_id)
);

create table if not exists public.daily_usage (
  family_id uuid not null references public.families(id) on delete cascade,
  usage_date date not null,
  active_seconds integer not null default 0 check (active_seconds >= 0),
  updated_at timestamptz not null default now(),
  primary key (family_id, usage_date)
);

-- Deliberately no remote parental PIN column. The local interface PIN stays on device.
create or replace function public.owns_playkids_family(target_family uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.families f
    where f.id = target_family and f.owner_id = (select auth.uid())
  );
$$;
revoke all on function public.owns_playkids_family(uuid) from public;
grant execute on function public.owns_playkids_family(uuid) to authenticated;

alter table public.families enable row level security;
alter table public.family_settings enable row level security;
alter table public.child_profiles enable row level security;
alter table public.activity_events enable row level security;
alter table public.game_achievements enable row level security;
alter table public.daily_usage enable row level security;

create policy "family owner reads own family" on public.families
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "user creates own family" on public.families
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "family owner updates own family" on public.families
  for update to authenticated using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
create policy "family owner deletes own family" on public.families
  for delete to authenticated using (owner_id = (select auth.uid()));

create policy "family owner manages settings" on public.family_settings
  for all to authenticated using (public.owns_playkids_family(family_id))
  with check (public.owns_playkids_family(family_id));
create policy "family owner manages child profiles" on public.child_profiles
  for all to authenticated using (public.owns_playkids_family(family_id))
  with check (public.owns_playkids_family(family_id));
create policy "family owner manages activity events" on public.activity_events
  for all to authenticated using (
    exists (select 1 from public.child_profiles p where p.id = profile_id and public.owns_playkids_family(p.family_id))
  ) with check (
    exists (select 1 from public.child_profiles p where p.id = profile_id and public.owns_playkids_family(p.family_id))
  );
create policy "family owner manages achievements" on public.game_achievements
  for all to authenticated using (
    exists (select 1 from public.child_profiles p where p.id = profile_id and public.owns_playkids_family(p.family_id))
  ) with check (
    exists (select 1 from public.child_profiles p where p.id = profile_id and public.owns_playkids_family(p.family_id))
  );
create policy "family owner manages daily usage" on public.daily_usage
  for all to authenticated using (public.owns_playkids_family(family_id))
  with check (public.owns_playkids_family(family_id));

grant select, insert, update, delete on public.families, public.family_settings,
  public.child_profiles, public.activity_events, public.game_achievements,
  public.daily_usage to authenticated;
