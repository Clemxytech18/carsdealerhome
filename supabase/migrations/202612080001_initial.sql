-- Apply in Supabase SQL Editor or with `supabase db push`.
create extension if not exists pgcrypto;

create table public.admin_users (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admin_users enable row level security;
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists(select 1 from public.admin_users where user_id=auth.uid()); $$;
revoke all on public.admin_users from anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

create table public.cars (
 id uuid primary key default gen_random_uuid(), brand text not null, model text not null,
 year integer not null check(year between 1900 and 2100), price numeric(12,2) not null check(price>=0),
 body text not null, engine text not null, fuel text not null, transmission text not null,
 mileage integer not null check(mileage>=0), seats integer not null check(seats between 1 and 100), color text not null,
 images text[] not null default '{}', video_id text check(video_id is null or video_id ~ '^[A-Za-z0-9_-]{11}$'),
 description text not null, features text[] not null default '{}',
 status text not null default 'available' check(status in ('available','sold')), created_at timestamptz not null default now()
);
alter table public.cars enable row level security;
create policy "Anyone can browse vehicle details" on public.cars for select using (true);
create policy "Only dealers manage inventory" on public.cars for all to authenticated using(public.is_admin()) with check(public.is_admin());

create table public.ownership_claims (
 id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,
 car_id uuid not null references public.cars(id), purchase_reference text not null check(length(purchase_reference) between 1 and 120),
 status text not null default 'pending' check(status in('pending','approved','rejected')),created_at timestamptz not null default now(),unique(user_id,car_id)
);
alter table public.ownership_claims enable row level security;
create policy "View own claims or dealer claims" on public.ownership_claims for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy "Submit own pending claim" on public.ownership_claims for insert to authenticated with check(user_id=auth.uid() and status='pending');

create table public.customer_vehicles (
 id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,
 car_id uuid not null unique references public.cars(id),current_mileage integer not null default 0 check(current_mileage>=0),
 last_service_mileage integer not null default 0 check(last_service_mileage>=0),last_service_date date,next_service_date date,
 created_at timestamptz not null default now()
);
alter table public.customer_vehicles enable row level security;
create policy "View own garage or dealer garage" on public.customer_vehicles for select to authenticated using(user_id=auth.uid() or public.is_admin());
-- No direct customer writes: ownership and mileage are validated in RPCs below.

create table public.bookings (
 id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id) on delete set null,car_id uuid references public.cars(id),
 kind text not null check(kind in('test-drive','inspection','maintenance','detailing','accessory','enquiry')),
 name text not null check(length(name) between 1 and 100),email text not null check(length(email) between 3 and 254 and position('@' in email)>1),
 phone text check(length(phone)<=40),preferred_date date not null check(preferred_date>='2000-01-01'::date),preferred_time text not null check(preferred_time in('Morning (9am–12pm)','Afternoon (12pm–5pm)')),
 message text not null default '' check(length(message)<=2500),status text not null default 'pending' check(status in('pending','confirmed','completed','cancelled')),
 created_at timestamptz not null default now()
);
alter table public.bookings enable row level security;
create policy "Visitors request appointments" on public.bookings for insert to anon,authenticated with check((user_id is null or user_id=auth.uid()) and status='pending');
create policy "Customers see own appointments and dealers see all" on public.bookings for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy "Dealers manage appointment status" on public.bookings for update to authenticated using(public.is_admin()) with check(public.is_admin());

create table public.service_history (
 id uuid primary key default gen_random_uuid(),vehicle_id uuid not null references public.customer_vehicles(id) on delete cascade,
 serviced_at date not null,mileage integer not null check(mileage>=0),notes text not null check(length(notes)<=2000),created_at timestamptz not null default now()
);
alter table public.service_history enable row level security;
create policy "View service records for own car or dealer" on public.service_history for select to authenticated using(public.is_admin() or exists(select 1 from public.customer_vehicles v where v.id=vehicle_id and v.user_id=auth.uid()));

grant select on public.cars to anon, authenticated;
grant insert,update,delete on public.cars to authenticated;
grant select,insert on public.ownership_claims to authenticated;
grant select on public.customer_vehicles, public.service_history to authenticated;
grant insert on public.bookings to anon,authenticated;
grant select,update on public.bookings to authenticated;

create function public.review_ownership(claim_id uuid,approve boolean) returns void language plpgsql security definer set search_path='' as $$
declare c public.ownership_claims; initial_mileage integer;
begin
 if not public.is_admin() then raise exception 'Dealer access required';end if;
 select * into c from public.ownership_claims where id=claim_id for update;
 if not found or c.status<>'pending' then raise exception 'Pending claim not found';end if;
 if approve then
  select mileage into initial_mileage from public.cars where id=c.car_id for update;
  insert into public.customer_vehicles(user_id,car_id,current_mileage,last_service_mileage) values(c.user_id,c.car_id,initial_mileage,initial_mileage);
  update public.cars set status='sold' where id=c.car_id;
 end if;
 update public.ownership_claims set status=case when approve then 'approved' else 'rejected' end where id=claim_id;
end;$$;
create function public.record_mileage(vehicle_id uuid,new_mileage integer) returns void language plpgsql security definer set search_path='' as $$
declare v public.customer_vehicles;
begin
 select * into v from public.customer_vehicles where id=vehicle_id and user_id=auth.uid() for update;
 if not found then raise exception 'Vehicle not found in your garage';end if;
 if new_mileage<v.current_mileage or new_mileage>2000000 then raise exception 'Mileage must not decrease or exceed 2,000,000 km';end if;
 update public.customer_vehicles set current_mileage=new_mileage where id=vehicle_id;
end;$$;
create function public.complete_service(vehicle_id uuid,service_date date,service_mileage integer,next_date date,service_notes text) returns void language plpgsql security definer set search_path='' as $$
declare v public.customer_vehicles;
begin
 if not public.is_admin() then raise exception 'Dealer access required';end if;
 select * into v from public.customer_vehicles where id=vehicle_id for update;
 if not found then raise exception 'Vehicle not found';end if;
 if service_date>current_date or next_date<=service_date or service_mileage<v.current_mileage then raise exception 'Check service date, next date and mileage';end if;
 insert into public.service_history(vehicle_id,serviced_at,mileage,notes) values(vehicle_id,service_date,service_mileage,service_notes);
 update public.customer_vehicles set current_mileage=service_mileage,last_service_mileage=service_mileage,last_service_date=service_date,next_service_date=next_date where id=vehicle_id;
end;$$;
revoke all on function public.review_ownership(uuid,boolean),public.record_mileage(uuid,integer),public.complete_service(uuid,date,integer,date,text) from public,anon;
grant execute on function public.review_ownership(uuid,boolean),public.record_mileage(uuid,integer),public.complete_service(uuid,date,integer,date,text) to authenticated;

create index on public.bookings(user_id);
create index on public.customer_vehicles(user_id);
create index on public.ownership_claims(user_id);
create index on public.service_history(vehicle_id);
create index on public.cars(status,brand,price);

-- Private buckets: account/request limits for the optional AI endpoint.
create table public.chat_limits(bucket text primary key, requests integer not null default 0, expires_at timestamptz not null);
alter table public.chat_limits enable row level security;
revoke all on public.chat_limits from anon,authenticated;
create function public.consume_chat_quota(client_hash text) returns boolean language plpgsql security definer set search_path='' as $$
declare client_count integer;global_count integer;
begin
 delete from public.chat_limits where expires_at<now();
 insert into public.chat_limits(bucket,requests,expires_at) values('global-'||to_char(now(),'YYYY-MM-DD'),1,date_trunc('day',now())+interval '1 day') on conflict(bucket) do update set requests=public.chat_limits.requests+1 returning requests into global_count;
 insert into public.chat_limits(bucket,requests,expires_at) values(client_hash||to_char(now(),'YYYY-MM-DD-HH24'),1,date_trunc('hour',now())+interval '1 hour') on conflict(bucket) do update set requests=public.chat_limits.requests+1 returning requests into client_count;
 return global_count<=200 and client_count<=20;
end;$$;
revoke all on function public.consume_chat_quota(text) from public,anon,authenticated;
grant execute on function public.consume_chat_quota(text) to service_role;

-- Validate appointment timing only on insertion, so old requests remain manageable.
create function public.validate_booking() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.preferred_date < (now() at time zone 'America/Denver')::date then raise exception 'Choose a future appointment date';end if;
 if (select count(*) from public.bookings where lower(email)=lower(new.email) and created_at>now()-interval '1 hour')>=5 then raise exception 'Too many requests. Please contact the dealer directly';end if;
 new.created_at=now();
 return new;
end;$$;
create trigger validate_booking before insert on public.bookings for each row execute function public.validate_booking();
