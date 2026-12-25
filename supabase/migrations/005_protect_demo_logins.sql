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
