-- Paste this whole file into the Supabase SQL Editor once, on an empty project.
-- It is migrations 001 + 002 + 003 joined together.


-- ===== 001_create_profiles =====
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null check (role in ('admin', 'operator', 'citizen')),
  department text check (
    department in ('police', 'health', 'revenue', 'transport')
    or department is null
  ),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

-- ===== 002_create_tables =====
-- 002_create_tables.sql

-- 1. Services Table
create table if not exists public.services (
  id text primary key,
  department_id text not null,
  category text not null,
  title text not null,
  description text,
  created_at timestamptz default now()
);

-- 2. Vocabularies Table
create table if not exists public.vocabularies (
  id text primary key,
  service_id text references public.services(id) on delete cascade,
  word text not null,
  sign_key text,
  media_type text default 'video',
  media_url text,
  instruction_text text,
  created_at timestamptz default now()
);

-- 3. Feedback Table
create table if not exists public.feedback (
  id text primary key,
  rating integer not null check (rating >= 1 and rating <= 5),
  comments text,
  kiosk_id text,
  department text,
  created_at timestamptz default now()
);

-- 4. Lessons Table
create table if not exists public.lessons (
  id integer primary key,
  name text not null,
  sign text not null,
  instruction text
);

-- 5. Staff Roster Table
create table if not exists public.staff_roster (
  id serial primary key,
  name text not null,
  role text not null,
  lessons text default '0/30',
  last_active text default 'Never',
  status text default 'not_started'
);

-- Row Level Security & Access Policies
alter table public.services enable row level security;
alter table public.vocabularies enable row level security;
alter table public.feedback enable row level security;
alter table public.lessons enable row level security;
alter table public.staff_roster enable row level security;

create policy "Allow public read access to services" on public.services for select using (true);
create policy "Allow public read access to vocabularies" on public.vocabularies for select using (true);
create policy "Allow public insert and read access to feedback" on public.feedback for select using (true);
create policy "Allow public insert to feedback" on public.feedback for insert with check (true);
create policy "Allow public read access to lessons" on public.lessons for select using (true);
create policy "Allow public read access to staff_roster" on public.staff_roster for select using (true);


-- ===== 003_signup_and_seed_fixes =====
-- 003_signup_and_seed_fixes.sql

-- Lessons carry an optional demo video
alter table public.lessons add column if not exists video_url text;

-- Create the profile when an account is created. The role is always 'citizen':
-- it is never read from the browser, so nobody can sign up as an officer or admin.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, role, department)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1), 'Citizen'),
    'citizen',
    null
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Explicit API access: newer Supabase projects may not grant it by default.
-- Row Level Security still decides which rows each user can reach.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.profiles to authenticated;
grant select on public.services, public.vocabularies, public.lessons, public.staff_roster to anon, authenticated;
grant select, insert on public.feedback to anon, authenticated;
grant all on public.profiles, public.services, public.vocabularies, public.feedback, public.lessons, public.staff_roster to service_role;
grant usage, select on all sequences in schema public to service_role;

notify pgrst, 'reload schema';
