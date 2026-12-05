-- Stable local identifiers make an explicit, repeatable IndexedDB/cloud merge idempotent.
alter table public.child_profiles add column if not exists local_id text;
alter table public.child_profiles add constraint child_profiles_family_local_id_key
  unique (family_id, local_id);

alter table public.activity_events add column if not exists local_id text;
alter table public.activity_events add constraint activity_events_profile_local_id_key
  unique (profile_id, local_id);

alter table public.child_drawings add column if not exists local_id text;
alter table public.child_drawings add constraint child_drawings_profile_local_id_key
  unique (profile_id, local_id);
