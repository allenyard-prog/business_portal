begin;

create table public.job_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  job_slug text not null check (job_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  job_title text not null check (char_length(btrim(job_title)) between 1 and 200),
  is_sample boolean not null default false,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  full_address text not null check (char_length(btrim(full_address)) between 1 and 500),
  state text not null check (char_length(btrim(state)) between 1 and 120),
  city text not null check (char_length(btrim(city)) between 1 and 120),
  phone text not null check (char_length(btrim(phone)) between 7 and 40),
  email text not null check (
    char_length(email) between 3 and 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  ),
  payment_method text not null check (payment_method in ('Cash App', 'Upwork', 'Venmo', 'PayPal', 'Bank transfer', 'Other')),
  contact_method text not null check (contact_method in ('Email', 'Phone call', 'Text message', 'WhatsApp', 'Other')),
  availability text not null check (char_length(btrim(availability)) between 1 and 300),
  bio text not null check (char_length(btrim(bio)) between 1 and 4000)
);

alter table public.job_applications enable row level security;

revoke all on table public.job_applications from public, anon, authenticated, service_role;
grant insert (
  job_slug, job_title, is_sample, name, full_address, state, city, phone, email,
  payment_method, contact_method, availability, bio
) on public.job_applications to service_role;

commit;
