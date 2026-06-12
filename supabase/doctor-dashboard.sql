alter table doctors
add column if not exists user_id uuid references auth.users(id) on delete set null;

alter table doctors
add column if not exists city text default 'Tirana';

alter table doctors
add column if not exists country text default 'Albania';

alter table doctors
add column if not exists clinic_name text default 'Balkan Medical Center';

alter table doctors enable row level security;

drop policy if exists "Allow everyone read doctors" on doctors;
create policy "Allow everyone read doctors"
on doctors
for select
to anon, authenticated
using (true);

drop policy if exists "Doctors can update own profile" on doctors;
create policy "Doctors can update own profile"
on doctors
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Authenticated users can create doctor profile" on doctors;
create policy "Authenticated users can create doctor profile"
on doctors
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Doctors can read appointments for their profile" on appointments;
create policy "Doctors can read appointments for their profile"
on appointments
for select
to authenticated
using (
  exists (
    select 1 from doctors
    where doctors.id = appointments.doctor_id
    and doctors.user_id = auth.uid()
  )
);

drop policy if exists "Doctors can update appointments for their profile" on appointments;
create policy "Doctors can update appointments for their profile"
on appointments
for update
to authenticated
using (
  exists (
    select 1 from doctors
    where doctors.id = appointments.doctor_id
    and doctors.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from doctors
    where doctors.id = appointments.doctor_id
    and doctors.user_id = auth.uid()
  )
);
