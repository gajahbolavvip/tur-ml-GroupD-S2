# Cara memasang pembaruan

1. Ekstrak zip ini, lalu salin isinya ke folder proyekmu (timpa file yang sama):
   - `next.config.mjs`
   - `src/lib/supabase/public.js`   (perbaikan: perubahan admin langsung tampil)
   - `src/lib/site.js`              (baru)
   - `src/app/site.css`             (baru)
   - `src/app/(public)/...`         (layout + 9 halaman publik)
   - `src/components/site/...`      (komponen baru)
   Dashboard admin, login, schema.sql, dan komponen lama tidak disentuh.
2. Jalankan `npm install` (tidak ada paket baru), lalu `npm run dev`.
3. Opsional: jalankan `supabase/data_awal.sql` di SQL Editor untuk mengisi 20 peraturan,
   hadiah (Juara 1-3, MVP, Savage), 9 slot tim, dan kerangka bracket Upper/Lower.
4. Font memakai Oswald dan Barlow dari Google Fonts lewat next/font (diunduh saat build).
