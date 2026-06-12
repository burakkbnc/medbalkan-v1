alter table appointments
add column if not exists appointment_day date;

alter table doctors
add column if not exists admin_status text not null default 'approved';

alter table doctors
add column if not exists plan text not null default 'free';

alter table doctors
add column if not exists is_featured boolean not null default false;

alter table doctors
add column if not exists profile_views integer not null default 0;

-- Backfill appointment_day for old demo data.
update appointments
set appointment_day = current_date
where appointment_day is null;

alter table appointments
alter column appointment_day set default current_date;

-- Admin-like broad read/update policies for MVP.
-- Production'da role bazlı super_admin ayrımı kuracağız.
drop policy if exists "Authenticated can read appointments for admin mvp" on appointments;
create policy "Authenticated can read appointments for admin mvp"
on appointments
for select
to authenticated
using (true);

drop policy if exists "Authenticated can update doctors for admin mvp" on doctors;
create policy "Authenticated can update doctors for admin mvp"
on doctors
for update
to authenticated
using (true)
with check (true);
