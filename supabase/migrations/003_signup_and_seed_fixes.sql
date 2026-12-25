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
