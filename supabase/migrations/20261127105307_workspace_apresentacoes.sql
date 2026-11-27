create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 150),
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'editor', 'viewer')),
  primary key (workspace_id, user_id)
);
create index workspace_members_user_idx on public.workspace_members(user_id, workspace_id);

create table public.presentations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  business text not null check (char_length(trim(business)) between 1 and 150),
  title text not null check (char_length(trim(title)) between 1 and 150),
  status text not null default 'draft' check (status in ('draft', 'queued', 'preparing', 'review', 'rendering', 'ready', 'failed')),
  result jsonb not null default '{}' check (jsonb_typeof(result) = 'object'),
  updated_at timestamptz not null default now(),
  unique (workspace_id, id)
);
create index presentations_workspace_idx on public.presentations(workspace_id, updated_at desc);

create table public.presentation_sources (
  workspace_id uuid not null,
  presentation_id uuid not null,
  name text not null check (char_length(name) between 1 and 180 and name !~ '[/\\]'),
  created_at timestamptz not null default now(),
  primary key (workspace_id, presentation_id, name),
  foreign key (workspace_id, presentation_id) references public.presentations(workspace_id, id) on delete cascade
);

create table public.presentation_jobs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  presentation_id uuid not null,
  requested_by uuid not null default auth.uid() references auth.users(id),
  kind text not null check (kind in ('propose', 'prepare', 'approve')),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 1000000),
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed')),
  claim uuid,
  attempts int not null default 0,
  lease_until timestamptz,
  created_at timestamptz not null default now(),
  foreign key (workspace_id, presentation_id) references public.presentations(workspace_id, id) on delete cascade
);
create unique index presentation_one_active_job on public.presentation_jobs(presentation_id) where status in ('queued', 'running');
create index presentation_jobs_queue_idx on public.presentation_jobs(created_at) where status in ('queued', 'running');
create index presentation_jobs_workspace_idx on public.presentation_jobs(workspace_id, presentation_id);

create table public.presentation_versions (
  workspace_id uuid not null,
  presentation_id uuid not null,
  id uuid not null default gen_random_uuid(),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  created_at timestamptz not null default now(),
  primary key (workspace_id, presentation_id, id),
  foreign key (workspace_id, presentation_id) references public.presentations(workspace_id, id) on delete cascade
);

create table public.presentation_comments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  presentation_id uuid not null,
  revision uuid not null,
  author_id uuid not null default auth.uid() references auth.users(id),
  slide int not null check (slide between 1 and 999),
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  foreign key (workspace_id, presentation_id, revision) references public.presentation_versions(workspace_id, presentation_id, id) on delete cascade
);
create index presentation_comments_version_idx on public.presentation_comments(workspace_id, presentation_id, revision);

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.presentations enable row level security;
alter table public.presentation_sources enable row level security;
alter table public.presentation_jobs enable row level security;
alter table public.presentation_versions enable row level security;
alter table public.presentation_comments enable row level security;

revoke all on public.workspaces, public.workspace_members, public.presentations, public.presentation_sources,
  public.presentation_jobs, public.presentation_versions, public.presentation_comments from anon, authenticated;
grant select on public.workspaces, public.workspace_members, public.presentations, public.presentation_sources,
  public.presentation_jobs, public.presentation_versions, public.presentation_comments to authenticated;
grant insert (name) on public.workspaces to authenticated;
grant insert (workspace_id, user_id, role) on public.workspace_members to authenticated;
grant insert (workspace_id, business, title) on public.presentations to authenticated;
grant insert (workspace_id, presentation_id, name) on public.presentation_sources to authenticated;
grant insert (workspace_id, presentation_id, kind, payload) on public.presentation_jobs to authenticated;
grant insert (workspace_id, presentation_id, revision, slide, body) on public.presentation_comments to authenticated;
grant all on public.workspaces, public.workspace_members, public.presentations, public.presentation_sources,
  public.presentation_jobs, public.presentation_versions, public.presentation_comments to service_role;

create policy workspace_read on public.workspaces for select to authenticated
  using (created_by = (select auth.uid()) or id in (select workspace_id from public.workspace_members where user_id = (select auth.uid())));
create policy workspace_insert on public.workspaces for insert to authenticated
  with check (created_by = (select auth.uid()));
create policy membership_read on public.workspace_members for select to authenticated
  using (user_id = (select auth.uid()));
-- Keep the owner lookup out of the membership policy graph.
create schema presentation_private;
revoke all on schema presentation_private from public;
grant usage on schema presentation_private to authenticated;
create function presentation_private.owns_workspace(target uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select from public.workspaces where id = target and created_by = (select auth.uid())
  );
$$;
revoke all on function presentation_private.owns_workspace(uuid) from public;
grant execute on function presentation_private.owns_workspace(uuid) to authenticated;
create policy membership_owner on public.workspace_members for insert to authenticated
  with check (presentation_private.owns_workspace(workspace_id)
    and ((role = 'owner' and user_id = (select auth.uid())) or (role in ('editor', 'viewer') and user_id <> (select auth.uid()))));

create function public.create_presentation_workspace(workspace_name text)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare workspace uuid;
begin
  insert into public.workspaces(name) values (trim(workspace_name)) returning id into workspace;
  insert into public.workspace_members(workspace_id, user_id, role) values (workspace, auth.uid(), 'owner');
  return workspace;
end;
$$;
revoke all on function public.create_presentation_workspace(text) from public, anon;
grant execute on function public.create_presentation_workspace(text) to authenticated;

do $$
declare relation text;
begin
  foreach relation in array array['presentations', 'presentation_sources', 'presentation_jobs', 'presentation_versions', 'presentation_comments'] loop
    execute format('create policy workspace_read on public.%I for select to authenticated using (workspace_id in (select workspace_id from public.workspace_members where user_id = (select auth.uid())))', relation);
  end loop;
  foreach relation in array array['presentations', 'presentation_sources', 'presentation_jobs', 'presentation_comments'] loop
    execute format('create policy workspace_write on public.%I for insert to authenticated with check (workspace_id in (select workspace_id from public.workspace_members where user_id = (select auth.uid()) and role in (''owner'', ''editor'')))', relation);
  end loop;
end;
$$;

insert into storage.buckets(id, name, public, file_size_limit)
values ('presentation-inputs', 'presentation-inputs', false, 25000000), ('presentation-exports', 'presentation-exports', false, 200000000);

create policy presentation_objects_read on storage.objects for select to authenticated
  using (bucket_id in ('presentation-inputs', 'presentation-exports') and exists (
    select 1 from public.presentations p
    where p.workspace_id::text = split_part(name, '/', 1) and p.id::text = split_part(name, '/', 2)
  ));
create policy presentation_objects_write on storage.objects for insert to authenticated
  with check (bucket_id = 'presentation-inputs' and array_length(string_to_array(name, '/'), 1) = 3 and exists (
    select 1 from public.presentations p join public.workspace_members m on m.workspace_id = p.workspace_id
    where p.workspace_id::text = split_part(name, '/', 1) and p.id::text = split_part(name, '/', 2)
      and m.user_id = (select auth.uid()) and m.role in ('owner', 'editor')
  ));

create function public.claim_presentation_job(worker_claim uuid)
returns setof public.presentation_jobs language plpgsql security invoker set search_path = '' as $$
begin
  return query
    update public.presentation_jobs j set status = 'running', claim = worker_claim,
      lease_until = now() + interval '15 minutes', attempts = attempts + 1
    where j.id = (
      select candidate.id from public.presentation_jobs candidate
      where candidate.status = 'queued' or (candidate.status = 'running' and candidate.lease_until <= now())
      order by candidate.created_at for update skip locked limit 1
    ) returning j.*;
end;
$$;
revoke all on function public.claim_presentation_job(uuid) from public, anon, authenticated;
grant execute on function public.claim_presentation_job(uuid) to service_role;

create function public.finish_presentation_job(job_id uuid, worker_claim uuid, next_status text, next_result jsonb)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare job public.presentation_jobs;
begin
  update public.presentation_jobs set status = case when next_status = 'failed' then 'failed' else 'done' end, lease_until = null
  where id = job_id and claim = worker_claim and status = 'running' returning * into job;
  if not found then return false; end if;
  update public.presentations set status = next_status, result = next_result, updated_at = now()
  where id = job.presentation_id and workspace_id = job.workspace_id;
  if next_status = 'ready' then
    insert into public.presentation_versions(workspace_id, presentation_id, id, snapshot)
      values (job.workspace_id, job.presentation_id, (next_result->>'revision')::uuid, next_result);
  end if;
  return true;
end;
$$;
revoke all on function public.finish_presentation_job(uuid, uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.finish_presentation_job(uuid, uuid, text, jsonb) to service_role;

alter publication supabase_realtime add table public.presentations;
alter publication supabase_realtime add table public.presentation_jobs;
