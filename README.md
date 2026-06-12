# MedBalkan V1 Starter

Next.js + Supabase başlangıç projesi.

## Kurulum

```bash
npm install
cp .env.example .env.local
npm run dev
```

Aç:
```text
http://localhost:3000
```

## Supabase

1. Supabase'de yeni proje oluştur.
2. SQL Editor içine `supabase/schema.sql` dosyasını yapıştır ve çalıştır.
3. Project Settings > API kısmından URL ve anon key al.
4. `.env.local` içine yaz.

## Sayfalar

- `/` hasta arama ve doktor listeleme
- `/doctors/1` doktor detay ve randevu demo akışı
- `/admin` klinik dashboard demo
