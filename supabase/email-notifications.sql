alter table doctors
add column if not exists contact_email text;

-- Existing test doctor için istersen elle doldur:
-- update doctors set contact_email = 'doktor@mail.com' where id = 1;
