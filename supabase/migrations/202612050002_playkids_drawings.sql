-- Drawing PNGs are stored as private Storage objects, not base64 in Postgres rows.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('playkids-drawings', 'playkids-drawings', false, 3145728, array['image/png'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.child_drawings (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.child_profiles(id) on delete cascade,
  object_path text not null unique,
  created_at timestamptz not null default now(),
  check (object_path ~ '^[0-9a-f-]+/[0-9a-f-]+/[0-9a-f-]+\.png$')
);
create index if not exists child_drawings_profile_created_idx
  on public.child_drawings(profile_id, created_at desc);

alter table public.child_drawings enable row level security;
create policy "family owner manages drawing metadata" on public.child_drawings
  for all to authenticated using (
    exists (
      select 1 from public.child_profiles p
      where p.id = profile_id and public.owns_playkids_family(p.family_id)
        and split_part(object_path, '/', 1) = p.family_id::text
        and split_part(object_path, '/', 2) = p.id::text
    )
  ) with check (
    exists (
      select 1 from public.child_profiles p
      where p.id = profile_id and public.owns_playkids_family(p.family_id)
        and split_part(object_path, '/', 1) = p.family_id::text
        and split_part(object_path, '/', 2) = p.id::text
    )
  );
grant select, insert, update, delete on public.child_drawings to authenticated;

create policy "family owner reads private drawings" on storage.objects
  for select to authenticated using (
    bucket_id = 'playkids-drawings' and exists (
      select 1 from public.child_profiles p
      join public.families f on f.id = p.family_id
      where p.id::text = (storage.foldername(name))[2]
        and f.id::text = (storage.foldername(name))[1]
        and f.owner_id = (select auth.uid())
    )
  );
create policy "family owner uploads private drawings" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'playkids-drawings' and exists (
      select 1 from public.child_profiles p
      join public.families f on f.id = p.family_id
      where p.id::text = (storage.foldername(name))[2]
        and f.id::text = (storage.foldername(name))[1]
        and f.owner_id = (select auth.uid())
    )
  );
create policy "family owner deletes private drawings" on storage.objects
  for delete to authenticated using (
    bucket_id = 'playkids-drawings' and exists (
      select 1 from public.child_profiles p
      join public.families f on f.id = p.family_id
      where p.id::text = (storage.foldername(name))[2]
        and f.id::text = (storage.foldername(name))[1]
        and f.owner_id = (select auth.uid())
    )
  );
