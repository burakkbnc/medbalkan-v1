alter table doctors
add column if not exists photo_url text;

-- Storage bucket: doctor-avatars
insert into storage.buckets (id, name, public)
values ('doctor-avatars', 'doctor-avatars', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view doctor avatars" on storage.objects;
create policy "Public can view doctor avatars"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'doctor-avatars');

drop policy if exists "Doctors can upload own avatar" on storage.objects;
create policy "Doctors can upload own avatar"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'doctor-avatars');

drop policy if exists "Doctors can update own avatar" on storage.objects;
create policy "Doctors can update own avatar"
on storage.objects
for update
to authenticated
using (bucket_id = 'doctor-avatars')
with check (bucket_id = 'doctor-avatars');
