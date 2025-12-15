-- Run this in your Supabase SQL Editor to confirm the admin user
UPDATE auth.users
SET email_confirmed_at = now(),
    confirmed_at = now(),
    last_sign_in_at = now(),
    raw_app_meta_data = '{"provider": "email", "providers": ["email"]}'::jsonb
WHERE email = 'praxislexadmin@gmail.com';
