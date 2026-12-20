begin;

create table public.admin_access (
  user_id uuid primary key references auth.users(id) on delete restrict,
  email text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected','revoked')),
  requested_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.admin_access enable row level security;
revoke all on public.admin_access from public, anon, authenticated;
grant select on public.admin_access to authenticated;

create function public.is_approved_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.admin_access where user_id = auth.uid() and status = 'approved'
  );
$$;
revoke all on function public.is_approved_admin() from public, anon;
grant execute on function public.is_approved_admin() to authenticated;

create policy "Read own request or administer access" on public.admin_access
for select to authenticated using (user_id = (select auth.uid()) or (select public.is_approved_admin()));

create function public.request_admin_access() returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.admin_access (user_id, email)
  select id, email from auth.users
  where id = auth.uid() and email_confirmed_at is not null and email is not null
  on conflict (user_id) do nothing;
end;
$$;
revoke all on function public.request_admin_access() from public, anon;
grant execute on function public.request_admin_access() to authenticated;

create function public.set_admin_access(target_user uuid, next_status text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  current_status text;
begin
  lock table public.admin_access in share row exclusive mode;
  if not public.is_approved_admin() then
    raise exception 'Admin approval required' using errcode = '42501';
  end if;
  select status into current_status from public.admin_access where user_id = target_user;
  if current_status is null then raise exception 'User not found'; end if;
  if not (
    (current_status = 'pending' and next_status in ('approved','rejected'))
    or (current_status = 'approved' and next_status = 'revoked')
    or (current_status in ('rejected','revoked') and next_status = 'approved')
  ) or next_status is null then
    raise exception 'Invalid access transition';
  end if;
  if current_status = 'approved' and not exists (
    select 1 from public.admin_access where status = 'approved' and user_id <> target_user
  ) then
    raise exception 'At least one approved admin is required' using errcode = '23514';
  end if;
  update public.admin_access set status = next_status, updated_at = now() where user_id = target_user;
end;
$$;
revoke all on function public.set_admin_access(uuid, text) from public, anon;
grant execute on function public.set_admin_access(uuid, text) to authenticated;

create table public.jobs (
  slug text primary key check (char_length(slug) <= 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(btrim(title)) between 1 and 200),
  team text not null check (char_length(btrim(team)) between 1 and 120),
  location text not null check (char_length(btrim(location)) between 1 and 120),
  engagement text not null check (char_length(btrim(engagement)) between 1 and 120),
  summary text not null check (char_length(btrim(summary)) between 1 and 1500),
  responsibilities text[] not null check (cardinality(responsibilities) between 1 and 30),
  qualifications text[] not null check (cardinality(qualifications) between 1 and 30),
  banner text not null default '' check (banner = '' or banner = '/careers/software-engineer.webp' or banner ~ '^[0-9a-f-]{36}\.webp$'),
  banner_alt text not null default '' check (char_length(banner_alt) <= 200),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  check (status <> 'published' or banner <> '')
);
alter table public.jobs enable row level security;
revoke all on public.jobs from public, anon, authenticated;
grant select on public.jobs to anon, authenticated;
grant insert (slug,title,team,location,engagement,summary,responsibilities,qualifications,banner,banner_alt,status) on public.jobs to authenticated;
grant update (title,team,location,engagement,summary,responsibilities,qualifications,banner,banner_alt,status) on public.jobs to authenticated;
create policy "Visitors read published jobs" on public.jobs for select to anon, authenticated using (status = 'published');
create policy "Admins read all jobs" on public.jobs for select to authenticated using ((select public.is_approved_admin()));
create policy "Admins create jobs" on public.jobs for insert to authenticated with check ((select public.is_approved_admin()));
create policy "Admins update jobs" on public.jobs for update to authenticated using ((select public.is_approved_admin())) with check ((select public.is_approved_admin()));

insert into public.jobs (slug, title, team, location, engagement, summary, responsibilities, qualifications, banner, status, is_sample)
values (
  'software-engineer', 'Software Engineer', 'Engineering', 'Remote', 'Contract',
  'Build and improve web applications alongside the teams that use them.',
  array['Turn client needs into practical features and well-documented technical decisions.', 'Build and maintain web applications, APIs, and integrations.', 'Review code, troubleshoot issues, and communicate progress and trade-offs clearly.'],
  array['Experience shipping and maintaining web applications.', 'Comfort with JavaScript or TypeScript, HTTP APIs, and relational data.', 'Ability to collaborate remotely and explain decisions to a mixed technical audience.'],
  '/careers/software-engineer.webp', 'published', true
);

alter table public.job_applications add column status text not null default 'new'
  check (status in ('new','in_review','interview','hired','rejected'));
create index job_applications_admin_order on public.job_applications (created_at desc, id desc);
grant select, update (status) on public.job_applications to authenticated;
create policy "Admins read applications" on public.job_applications for select to authenticated using ((select public.is_approved_admin()));
create policy "Admins update application status" on public.job_applications for update to authenticated using ((select public.is_approved_admin())) with check ((select public.is_approved_admin()));

create function public.snapshot_published_job() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select title, is_sample into new.job_title, new.is_sample
  from public.jobs where slug = new.job_slug and status = 'published' for share;
  if not found then raise exception 'Job is no longer published' using errcode = 'P0002'; end if;
  return new;
end;
$$;
revoke all on function public.snapshot_published_job() from public, anon, authenticated;
create trigger applications_require_published_job before insert on public.job_applications
for each row execute function public.snapshot_published_job();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('job-banners', 'job-banners', true, 4194304, array['image/webp']);
create policy "Admins upload job banners" on storage.objects for insert to authenticated
with check (bucket_id = 'job-banners' and name ~ '^[0-9a-f-]{36}\.webp$' and (select public.is_approved_admin()));

commit;
