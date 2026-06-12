
-- V3.8 Admin dashboard yardımcı kolonlar ve güvenli MVP policy'leri

alter table doctors
add column if not exists admin_status text not null default 'approved';

alter table doctors
add column if not exists plan text not null default 'free';

alter table doctors
add column if not exists is_featured boolean not null default false;

alter table doctors
add column if not exists profile_views integer not null default 0;

-- Admin panel MVP aşaması için okuma policy'leri
-- Production aşamasında admin role bazlı daraltacağız.

alter table doctors enable row level security;
alter table appointments enable row level security;
alter table reviews enable row level security;
alter table favorite_doctors enable row level security;

drop policy if exists "Admin mvp can read doctors" on doctors;
create policy "Admin mvp can read doctors"
on doctors
for select
to authenticated
using (true);

drop policy if exists "Admin mvp can update doctors" on doctors;
create policy "Admin mvp can update doctors"
on doctors
for update
to authenticated
using (true)
with check (true);

drop policy if exists "Admin mvp can read appointments" on appointments;
create policy "Admin mvp can read appointments"
on appointments
for select
to authenticated
using (true);

drop policy if exists "Admin mvp can read reviews" on reviews;
create policy "Admin mvp can read reviews"
on reviews
for select
to authenticated
using (true);

drop policy if exists "Admin mvp can read favorites" on favorite_doctors;
create policy "Admin mvp can read favorites"
on favorite_doctors
for select
to authenticated
using (true);
