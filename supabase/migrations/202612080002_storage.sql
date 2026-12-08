-- Supabase Storage is managed by Supabase; execute after the core migration.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('car-images','car-images',true,10485760,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
create policy "Public vehicle photography" on storage.objects for select to anon,authenticated using(bucket_id='car-images');
create policy "Dealer photo uploads" on storage.objects for insert to authenticated with check(bucket_id='car-images' and public.is_admin());
create policy "Dealer photo changes" on storage.objects for update to authenticated using(bucket_id='car-images' and public.is_admin()) with check(bucket_id='car-images' and public.is_admin());
create policy "Dealer photo removal" on storage.objects for delete to authenticated using(bucket_id='car-images' and public.is_admin());
