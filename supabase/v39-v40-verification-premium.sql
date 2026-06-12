
-- V3.9 Doctor Verification + V4.0 Premium Doctor

alter table doctors
add column if not exists verification_status text not null default 'not_submitted';

alter table doctors
add column if not exists diploma_url text;

alter table doctors
add column if not exists license_url text;

alter table doctors
add column if not exists verification_note text;

alter table doctors
add column if not exists plan text not null default 'free';

alter table doctors
add column if not exists plan_status text not null default 'inactive';

alter table doctors
add column if not exists premium_started_at timestamptz;

alter table doctors
add column if not exists premium_until timestamptz;

alter table doctors
add column if not exists is_featured boolean not null default false;

alter table doctors
add column if not exists is_sponsored boolean not null default false;

insert into storage.buckets (id, name, public)
values ('doctor-documents', 'doctor-documents', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view doctor documents" on storage.objects;
create policy "Public can view doctor documents"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'doctor-documents');

drop policy if exists "Doctors can upload verification documents" on storage.objects;
create policy "Doctors can upload verification documents"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'doctor-documents');

drop policy if exists "Doctors can update verification documents" on storage.objects;
create policy "Doctors can update verification documents"
on storage.objects
for update
to authenticated
using (bucket_id = 'doctor-documents')
with check (bucket_id = 'doctor-documents');
