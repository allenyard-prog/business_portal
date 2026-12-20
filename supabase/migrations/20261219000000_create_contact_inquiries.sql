create table public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  email text not null check (
    char_length(email) between 3 and 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  ),
  message text not null check (char_length(btrim(message)) between 1 and 3000)
);

alter table public.contact_inquiries enable row level security;

revoke all on table public.contact_inquiries from public, anon, authenticated, service_role;
grant insert (name, email, message) on public.contact_inquiries to service_role;
