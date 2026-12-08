-- Unknown prices and odometer readings must never be represented as zero or guesses.
alter table public.cars alter column price drop not null;
alter table public.cars alter column mileage drop not null;
alter table public.cars add column slug text unique;
alter table public.cars add column photo_note text;
alter table public.cars add column price_is_estimate boolean not null default false;
alter table public.cars add column price_note text;
alter table public.cars add column price_source text;
alter table public.cars add column mileage_display text;
alter table public.cars add column mileage_note text;

create or replace function public.review_ownership(claim_id uuid,approve boolean) returns void language plpgsql security definer set search_path='' as $$
declare c public.ownership_claims; initial_mileage integer;
begin
 if not public.is_admin() then raise exception 'Dealer access required';end if;
 select * into c from public.ownership_claims where id=claim_id for update;
 if not found or c.status<>'pending' then raise exception 'Pending claim not found';end if;
 if approve then
  select mileage into initial_mileage from public.cars where id=c.car_id for update;
  if initial_mileage is null then raise exception 'Record verified vehicle mileage before approving ownership';end if;
  insert into public.customer_vehicles(user_id,car_id,current_mileage,last_service_mileage) values(c.user_id,c.car_id,initial_mileage,initial_mileage);
  update public.cars set status='sold' where id=c.car_id;
 end if;
 update public.ownership_claims set status=case when approve then 'approved' else 'rejected' end where id=claim_id;
end;$$;
