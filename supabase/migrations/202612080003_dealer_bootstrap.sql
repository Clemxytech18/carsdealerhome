-- Activate only the pre-authorised dealer, after email confirmation, while no admin exists.
-- No customer can choose their role or invoke this trigger function directly.
create function public.bootstrap_dealer_admin() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.email_confirmed_at is not null
    and lower(new.email)='clement@clemxytech.com'
    and not exists(select 1 from public.admin_users) then
  insert into public.admin_users(user_id) values(new.id) on conflict do nothing;
 end if;
 return new;
end;$$;
revoke all on function public.bootstrap_dealer_admin() from public,anon,authenticated;
create trigger bootstrap_dealer_admin
 after insert or update of email,email_confirmed_at on auth.users
 for each row execute function public.bootstrap_dealer_admin();

-- Also support a dealer who confirmed their email before this migration.
insert into public.admin_users(user_id)
select id from auth.users
where lower(email)='clement@clemxytech.com' and email_confirmed_at is not null
 and not exists(select 1 from public.admin_users)
on conflict do nothing;
