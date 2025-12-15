-- Function to make a user a superadmin by email
-- Usage: select make_superuser('email@example.com');

create or replace function make_superuser(target_email text)
returns void as $$
declare
  target_user_id uuid;
begin
  -- Find user in auth.users
  select id into target_user_id from auth.users where email = target_email;

  if target_user_id is null then
    raise exception 'User not found';
  end if;

  -- Update profiles table
  update public.profiles
  set role = 'SUPERADMIN'
  where id = target_user_id;
  
  -- Create profile if it doesn't exist (edge case)
  if not found then
      insert into public.profiles (id, email, role)
      values (target_user_id, target_email, 'SUPERADMIN');
  end if;

end;
$$ language plpgsql security definer;
