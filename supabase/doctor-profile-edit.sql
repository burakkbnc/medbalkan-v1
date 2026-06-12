alter table doctors
add column if not exists photo_url text;

alter table doctors
add column if not exists whatsapp text;

alter table doctors
add column if not exists years_experience integer default 0;

alter table doctors
add column if not exists profile_views integer default 0;

alter table doctors
add column if not exists languages_text text default 'EN';

alter table doctors
add column if not exists is_accepting_patients boolean default true;
