-- Paste this whole file into the Supabase SQL Editor once, on an empty project.
-- It is migrations 001 to 004 joined together.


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


-- ===== 004_real_data =====
-- 004_real_data.sql
-- Saves what really happens in the app, and keeps demo data apart from real data.
--
-- Every row belongs to one side: is_demo = true (shown only to the demo logins)
-- or is_demo = false (shown only to real logins).

-- 1. Which accounts are demo accounts. New accounts are always real.
alter table public.profiles add column if not exists is_demo boolean not null default false;

-- 2. Every message staff send to a kiosk
create table if not exists public.kiosk_messages (
  id bigint generated always as identity primary key,
  message_id text not null,
  department text not null,
  is_demo boolean not null default false,
  sent_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists kiosk_messages_report_idx
  on public.kiosk_messages (is_demo, department, created_at);

-- 3. Visitor ratings
alter table public.feedback add column if not exists is_demo boolean not null default false;

-- 4. Letters passed and videos watched, saved to the account
create table if not exists public.user_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('letter', 'message')),
  item_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);

-- 5. staff_roster holds only sample colleagues for the demo reports.
--    Real staff come from profiles and user_progress.
alter table public.staff_roster
  add column if not exists department text,
  add column if not exists lessons_done integer not null default 0,
  add column if not exists last_active_days integer,
  drop column if exists lessons,
  drop column if exists last_active,
  drop column if exists status;

-- 6. Only the backend may read or write these tables.
--    It checks who is asking and which side they belong to.
alter table public.kiosk_messages enable row level security;
alter table public.user_progress enable row level security;

drop policy if exists "Allow public insert and read access to feedback" on public.feedback;
drop policy if exists "Allow public insert to feedback" on public.feedback;
drop policy if exists "Allow public read access to staff_roster" on public.staff_roster;

revoke all on public.kiosk_messages, public.user_progress, public.feedback, public.staff_roster
  from anon, authenticated;
grant all on public.kiosk_messages, public.user_progress, public.feedback, public.staff_roster
  to service_role;
grant usage, select on all sequences in schema public to service_role;

-- 7. The numbers on the Reports page. p_department = null means every department.
create or replace function public.get_report(p_is_demo boolean, p_department text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with messages as (
    select message_id, date_trunc('month', created_at at time zone 'Asia/Kolkata') as month
    from public.kiosk_messages
    where is_demo = p_is_demo
      and (p_department is null or department = p_department)
      and created_at <= now()
  ),
  months as (
    select generate_series(
      date_trunc('month', now() at time zone 'Asia/Kolkata') - interval '5 months',
      date_trunc('month', now() at time zone 'Asia/Kolkata'),
      interval '1 month'
    ) as month
  ),
  ratings as (
    select rating
    from public.feedback
    where is_demo = p_is_demo
      and (p_department is null or department = p_department)
      and created_at <= now()
  )
  select jsonb_build_object(
    'months', (
      select jsonb_agg(
        jsonb_build_object(
          'month', to_char(months.month, 'YYYY-MM'),
          'count', (select count(*) from messages where messages.month = months.month)
        ) order by months.month
      )
      from months
    ),
    'totalMessages', (select count(*) from messages),
    'topMessage', (
      select jsonb_build_object('messageId', message_id, 'count', count(*))
      from messages
      group by message_id
      order by count(*) desc, message_id
      limit 1
    ),
    'rating', (
      select jsonb_build_object('average', round(avg(rating), 1), 'count', count(*)) from ratings
    )
  );
$$;

-- 8. Training progress of each staff member. A full course is 32 lessons.
create or replace function public.get_staff_progress(p_is_demo boolean, p_department text)
returns table (name text, role text, department text, lessons_done integer, last_active timestamptz)
language sql
stable
set search_path = ''
as $$
  select
    profiles.name,
    null,
    profiles.department,
    (count(*) filter (where progress.kind = 'letter')
      + least(6, count(*) filter (where progress.kind = 'message')))::integer,
    max(progress.created_at)
  from public.profiles
  left join public.user_progress as progress on progress.user_id = profiles.id
  where profiles.role = 'operator'
    and profiles.is_active
    and profiles.is_demo = p_is_demo
    and (p_department is null or profiles.department = p_department)
  group by profiles.id

  union all

  select
    staff.name, staff.role, staff.department, staff.lessons_done,
    now() - interval '1 day' * staff.last_active_days
  from public.staff_roster as staff
  where p_is_demo
    and (p_department is null or staff.department = p_department)

  order by 4 desc, 1;
$$;

-- 9. Puts the sample data back to its starting state. Real data is never touched.
--    Samples run from six months ago to a year ahead, and reports count only up to now,
--    so the demo keeps looking current. Run it again within a year to extend it.
create or replace function public.load_demo_data()
returns void
language plpgsql
security definer -- it has to look up the demo emails in auth.users
set search_path = ''
as $$
begin
  update public.profiles
  set is_demo = true
  from auth.users
  where users.id = profiles.id
    and users.email in (
      'admin@godsign.gov.in', 'police@godsign.gov.in', 'health@godsign.gov.in',
      'revenue@godsign.gov.in', 'transport@godsign.gov.in', 'citizen@godsign.gov.in'
    );

  delete from public.kiosk_messages where is_demo;
  delete from public.feedback where is_demo or id in ('fb_101', 'fb_102', 'fb_103');
  delete from public.staff_roster where true;
  delete from public.user_progress
  where user_id in (select id from public.profiles where is_demo);

  -- One to four messages a day in each department. The first message is the most used.
  -- hashtext gives numbers that look random but are the same on every run.
  insert into public.kiosk_messages (message_id, department, is_demo, created_at)
  select
    departments.messages[1 + floor(6 * power(picks.choice, 1.6))::int],
    departments.name,
    true,
    days.day + interval '10 hours' + interval '1 minute' * (picks.choice * 420)
  from (values
    ('police', array['help', 'complaint', 'lost', 'verify', 'feedback', 'emergency'], 4),
    ('health', array['wait', 'help', 'symptoms', 'appointment', 'feedback', 'emergency'], 4),
    ('revenue', array['token', 'certificate', 'help', 'wait', 'land', 'feedback'], 3),
    ('transport', array['license', 'token', 'wait', 'help', 'registration', 'feedback'], 3)
  ) as departments (name, messages, busiest)
  cross join generate_series(
    date_trunc('month', now()) - interval '5 months', now() + interval '1 year', interval '1 day'
  ) as days (day)
  cross join generate_series(1, 4) as slots (slot)
  cross join lateral (
    select
      abs(hashtext(departments.name || days.day::date || slots.slot) % 1000) / 1000.0 as choice,
      abs(hashtext('busy' || departments.name || days.day::date) % 1000) / 1000.0 as busy
  ) as picks
  -- Quieter at first, busier as staff get used to it
  where slots.slot <= 1 + floor(
    picks.busy * departments.busiest
    * least(1, 0.3 + 0.7 * (days.day::date - (date_trunc('month', now()) - interval '5 months')::date) / 170.0)
  );

  -- A rating every second day or so, mostly 4 and 5
  insert into public.feedback (id, rating, comments, kiosk_id, department, is_demo, created_at)
  select
    'demo_' || departments.name || '_' || to_char(days.day, 'YYYYMMDD'),
    case when picks.mood < 0.45 then 5 when picks.mood < 0.80 then 4 when picks.mood < 0.93 then 3 else 2 end,
    null,
    'demo-' || departments.name,
    departments.name,
    true,
    days.day + interval '12 hours'
  from (values ('police'), ('health'), ('revenue'), ('transport')) as departments (name)
  cross join generate_series(
    date_trunc('month', now()) - interval '5 months', now() + interval '1 year', interval '1 day'
  ) as days (day)
  cross join lateral (
    select
      abs(hashtext('mood' || departments.name || days.day::date) % 1000) / 1000.0 as mood,
      abs(hashtext('rated' || departments.name || days.day::date) % 2) as rated
  ) as picks
  where picks.rated = 1;

  -- Sample colleagues. A full course is 32 lessons: 26 letters and 6 messages.
  insert into public.staff_roster (name, role, department, lessons_done, last_active_days) values
    ('Rajesh Kumar', 'Inspector', 'police', 32, 0),
    ('Anita Singh', 'Sub-Inspector', 'police', 24, 1),
    ('Amit Patel', 'Constable', 'police', 12, 3),
    ('Suresh Rao', 'Assistant', 'police', 0, null),
    ('Dr. Vikram Nair', 'Resident Doctor', 'health', 32, 0),
    ('Meena Kumari', 'Head Nurse', 'health', 18, 1),
    ('Alok Verma', 'Triage Officer', 'health', 5, 4),
    ('Sunita Roy', 'Ward Assistant', 'health', 0, null),
    ('Sunita Sharma', 'Naib Tehsildar', 'revenue', 32, 1),
    ('Sanjay Gupta', 'Revenue Inspector', 'revenue', 14, 2),
    ('Kavita Joshi', 'Patwari', 'revenue', 4, 5),
    ('Ramesh Chand', 'Record Assistant', 'revenue', 0, null),
    ('Pooja Sharma', 'Assistant RTO', 'transport', 32, 0),
    ('Manoj Verma', 'Licensing Officer', 'transport', 15, 1),
    ('Deepa Nair', 'Vehicle Inspector', 'transport', 3, 7),
    ('Rahul Saxena', 'Counter Assistant', 'transport', 0, null);

  -- The demo logins' own progress: A to T and three videos.
  -- The admin has finished everything, so the certificate can be shown.
  insert into public.user_progress (user_id, kind, item_id)
  select profiles.id, 'letter', letters.number::text
  from public.profiles
  cross join generate_series(1, 26) as letters (number)
  where profiles.is_demo and (profiles.role = 'admin' or letters.number <= 20);

  insert into public.user_progress (user_id, kind, item_id)
  select profiles.id, 'message', messages.id
  from public.profiles
  cross join lateral unnest(
    case
      when profiles.role = 'admin' then array['help', 'verify', 'complaint', 'wait', 'emergency', 'feedback']
      when profiles.role = 'citizen' then array['help', 'directions', 'complaint']
      when profiles.department = 'police' then array['help', 'complaint', 'lost']
      when profiles.department = 'health' then array['help', 'symptoms', 'appointment']
      when profiles.department = 'revenue' then array['help', 'certificate', 'land']
      else array['help', 'license', 'registration']
    end
  ) as messages (id)
  where profiles.is_demo;
end;
$$;

revoke execute on function public.get_report(boolean, text) from public, anon, authenticated;
revoke execute on function public.get_staff_progress(boolean, text) from public, anon, authenticated;
revoke execute on function public.load_demo_data() from public, anon, authenticated;
grant execute on function public.get_report(boolean, text) to service_role;
grant execute on function public.get_staff_progress(boolean, text) to service_role;
grant execute on function public.load_demo_data() to service_role;

select public.load_demo_data();

notify pgrst, 'reload schema';


-- The demo password is public, so anyone signed in with it could change the password or email
-- and lock every other visitor out. This refuses such changes for demo accounts only.
-- "npm run seed" still works, because it deletes the demo accounts and creates them again.

create or replace function public.protect_demo_login()
returns trigger
language plpgsql
security definer -- Supabase Auth itself may not read the profiles table
set search_path = ''
as $$
begin
  if exists (select 1 from public.profiles where id = old.id and is_demo) then
    raise exception 'Demo accounts cannot be changed';
  end if;
  return new;
end;
$$;

revoke execute on function public.protect_demo_login() from public, anon, authenticated;

drop trigger if exists protect_demo_login on auth.users;
create trigger protect_demo_login
  before update on auth.users
  for each row
  when (
    old.email is distinct from new.email
    or old.phone is distinct from new.phone
    or old.encrypted_password is distinct from new.encrypted_password
    or old.raw_user_meta_data is distinct from new.raw_user_meta_data
  )
  execute function public.protect_demo_login();
