-- Run through the authenticated Management API. Every fixture is rolled back.
BEGIN;
create temp table cdh_smoke(customer uuid,outsider uuid,dealer uuid,car uuid,claim uuid,vehicle uuid) on commit drop;
insert into cdh_smoke values(gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),null,null);
grant select,update on cdh_smoke to anon,authenticated;
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at,raw_app_meta_data,raw_user_meta_data)
select id,'authenticated','authenticated','smoke-'||id||'@example.invalid',now(),now(),now(),'{}'::jsonb,'{}'::jsonb
from (select customer as id from cdh_smoke union all select outsider from cdh_smoke union all select dealer from cdh_smoke) fixture;
insert into public.admin_users(user_id) select dealer from cdh_smoke;
insert into public.cars(id,brand,model,year,price,body,engine,fuel,transmission,mileage,seats,color,description)
select car,'Test','Rollback-only fixture',2024,30000,'SUV','2.0L','Petrol','Automatic',10000,5,'White','Not a real vehicle' from cdh_smoke;

set local role anon;
select set_config('request.jwt.claim.sub','',true);
DO $$begin
 if (select count(*) from public.cars where id=(select car from cdh_smoke))<>1 then raise exception 'Anonymous inventory access failed';end if;
 begin perform * from public.admin_users;raise exception 'Anonymous admin table access leaked';exception when insufficient_privilege then null;end;
end$$;
insert into public.bookings(kind,name,email,preferred_date,preferred_time,message)
select 'test-drive','Rollback-only smoke fixture','smoke-'||car||'@example.invalid',current_date+7,'Morning (9am–12pm)','cdh-hosted-smoke' from cdh_smoke;
DO $$begin
 if exists(select 1 from public.bookings where message='cdh-hosted-smoke') then raise exception 'Guest booking details leaked';end if;
end$$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub',(select customer::text from cdh_smoke),true);
insert into public.ownership_claims(user_id,car_id,purchase_reference) select customer,car,'ROLLBACK-ONLY' from cdh_smoke;
update cdh_smoke set claim=(select id from public.ownership_claims where car_id=cdh_smoke.car);
DO $$begin
 if public.is_admin() then raise exception 'Customer received admin access';end if;
 begin perform public.review_ownership((select claim from cdh_smoke),true);raise exception 'Customer approved own claim';exception when raise_exception then if sqlerrm<>'Dealer access required' then raise;end if;end;
 begin insert into public.admin_users(user_id) select customer from cdh_smoke;raise exception 'Customer granted own admin role';exception when insufficient_privilege then null;end;
end$$;
select set_config('request.jwt.claim.sub',(select dealer::text from cdh_smoke),true);
select public.review_ownership((select claim from cdh_smoke),true);
update cdh_smoke set vehicle=(select id from public.customer_vehicles where car_id=cdh_smoke.car);
DO $$begin
 if (select status from public.cars where id=(select car from cdh_smoke))<>'sold' then raise exception 'Dealer approval did not mark vehicle sold';end if;
 if not exists(select 1 from public.customer_vehicles where id=(select vehicle from cdh_smoke) and user_id=(select customer from cdh_smoke)) then raise exception 'Ownership assignment failed';end if;
end$$;
select set_config('request.jwt.claim.sub',(select customer::text from cdh_smoke),true);
select public.record_mileage((select vehicle from cdh_smoke),11000);
DO $$begin
 begin perform public.record_mileage((select vehicle from cdh_smoke),9000);raise exception 'Mileage decrease accepted';exception when raise_exception then if sqlerrm not like 'Mileage must not decrease%' then raise;end if;end;
end$$;
select set_config('request.jwt.claim.sub',(select outsider::text from cdh_smoke),true);
DO $$begin
 if exists(select 1 from public.customer_vehicles where id=(select vehicle from cdh_smoke)) then raise exception 'Other customer garage leaked';end if;
 if exists(select 1 from public.ownership_claims where id=(select claim from cdh_smoke)) then raise exception 'Other customer claim leaked';end if;
 begin perform public.record_mileage((select vehicle from cdh_smoke),12000);raise exception 'Other customer changed mileage';exception when raise_exception then if sqlerrm<>'Vehicle not found in your garage' then raise;end if;end;
end$$;
select set_config('request.jwt.claim.sub',(select dealer::text from cdh_smoke),true);
select public.complete_service((select vehicle from cdh_smoke),current_date,11000,current_date+180,'Rollback-only oil and filter service');
select set_config('request.jwt.claim.sub',(select customer::text from cdh_smoke),true);
DO $$begin
 if not exists(select 1 from public.service_history where vehicle_id=(select vehicle from cdh_smoke) and mileage=11000) then raise exception 'Customer service history missing';end if;
 if not exists(select 1 from public.customer_vehicles where id=(select vehicle from cdh_smoke) and last_service_mileage=11000 and next_service_date=current_date+180) then raise exception 'Service reminder update failed';end if;
end$$;
select set_config('request.jwt.claim.sub',(select outsider::text from cdh_smoke),true);
DO $$begin
 if exists(select 1 from public.service_history where vehicle_id=(select vehicle from cdh_smoke)) then raise exception 'Other customer service history leaked';end if;
end$$;
reset role;
ROLLBACK;
