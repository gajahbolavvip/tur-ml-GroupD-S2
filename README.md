# Website Turnamen Mobile Legends

Next.js (App Router) + Tailwind CSS + Supabase (PostgreSQL, Auth, Storage).
Semua halaman membaca dari database. Tidak ada data statis dan tidak ada tombol pajangan.

## Fitur

**Publik** (tanpa login): Beranda (banner + info terbaru), Tim, Jadwal & Hasil, Klasemen, Playoff (bracket), MVP, Savage, Rules, Prizepool.

**Admin** (`/login` → `/admin`): CRUD untuk turnamen, banner, informasi, tim, pemain, jadwal & skor liga, bracket playoff, MVP & Savage, rules, dan prizepool. Upload logo/foto/banner ke Supabase Storage.

**Sistem turnamen**
- Liga + playoff, tim ditambahkan manual.
- Format BO1/BO3/BO5 dipilih per pertandingan.
- Admin mengisi skor, database menentukan pemenang dan menolak skor yang mustahil.
- Klasemen dihitung otomatis dari hasil liga (view `standings`), jadi selalu sinkron.
- Poin menang/kalah dan urutan tie-breaker diatur admin. Pilihan tie-breaker: selisih game, jumlah game menang, jumlah match menang, head-to-head. Seed tim tersedia sebagai penentu manual terakhir.
- Pemenang playoff naik otomatis ke match berikutnya (dan yang kalah turun ke lower bracket jika dihubungkan).

## 1. Konfigurasi Supabase (sekali saja)

1. Buat project di https://supabase.com (catat password database, simpan baik-baik).
2. Buka **SQL Editor → New query**, tempel seluruh isi `supabase/schema.sql`, klik **Run**.
   Jika ada error, jangan lanjut: salin pesan error-nya dan perbaiki dulu.
3. Buat akun admin: **Authentication → Users → Add user → Create new user**. Isi email dan password, centang **Auto Confirm User**.
4. Jadikan akun itu admin. Di SQL Editor (query baru), jalankan:
   ```sql
   update public.profiles set role = 'admin' where email = 'EMAIL_ADMIN_KAMU';
   ```
   Pastikan hasilnya `1 row` (artinya akun ditemukan).
5. Matikan pendaftaran publik: **Authentication → Sign In / Providers**, matikan **Allow new users to sign up**.
   Akun baru tetap tidak bisa menulis data (role default `user`), tetapi ini lebih rapi. Akun yang dibuat lewat dashboard (langkah 3) tetap bisa dibuat.
6. Ambil kunci API: **Project Settings → API**. Catat **Project URL** dan kunci **anon / publishable**.
   **Jangan pernah memakai `service_role` / secret key di project ini.**

## 2. Menjalankan secara lokal

Butuh Node.js 18.17 atau lebih baru.

```bash
npm install
cp .env.example .env.local     # lalu isi URL dan anon key dari langkah 1.6
npm run dev                    # buka http://localhost:3000
```

Untuk memastikan siap produksi: `npm run build && npm start`.

## 3. Deploy (Vercel)

1. Upload project ke GitHub, lalu import di vercel.com.
2. Isi Environment Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (dan opsional `NEXT_PUBLIC_SITE_NAME`).
3. Deploy. Tidak perlu pengaturan redirect khusus karena login memakai email + password.

## 4. Cara memakai dashboard admin

Urutan yang disarankan (juga tampil di halaman Ringkasan):

1. **Turnamen**: buat turnamen, atur poin menang/kalah dan tie-breaker, centang **Turnamen aktif**.
2. **Tim** lalu **Pemain**.
3. **Jadwal & Skor Liga**: pilih Tim A/B, format BO, jadwal (WIB). Setelah bertanding, isi skor dan ubah status ke **Selesai**.
4. **Bracket Playoff**: buat semua match. Buat match tujuan (mis. final) lebih dulu, lalu isi **Pemenang lanjut ke** + slot (Tim A/B) di match sebelumnya. Untuk double elimination isi juga **Yang kalah turun ke**.
5. **MVP & Savage**: ubah jumlah per pemain.
6. **Banner, Informasi, Rules, Prizepool**: lengkapi konten.

Catatan perilaku:
- Semua jadwal diinput dan ditampilkan dalam WIB (UTC+7), apa pun zona waktu browser admin.
- Tim yang masih punya pertandingan tidak bisa dihapus sampai pertandingannya dihapus (pesan error akan muncul).
- Menghapus atau mengganti gambar di form tidak menghapus file lamanya di Storage. Bersihkan manual lewat **Storage → tournament-assets** jika perlu.
- Jika match playoff yang sudah selesai dikembalikan ke status lain, tim yang sudah naik ke match berikutnya tidak ditarik kembali otomatis. Koreksi manual di match tujuan.
- Head-to-head akurat untuk dua tim yang seri. Untuk tiga tim atau lebih, yang dihitung adalah kemenangan atas tim berpoin sama (pendekatan).

## 5. Pengujian

### Uji fungsi (di aplikasi)

| Uji | Langkah | Hasil yang benar |
|---|---|---|
| Klasemen otomatis | Buat tim A, B, C (menang 3 poin). BO3 selesai: A–B 2-0, B–C 2-1, A–C 2-1 | A: 6 poin (selisih +3), B: 3 poin, C: 0 poin |
| Validasi skor | BO3, status Selesai, skor 3-0 | Ditolak: "Skor tidak valid: maksimal 2 untuk format BO3" |
| Skor belum final | BO3 Selesai dengan skor 1-1 | Ditolak: salah satu tim harus mencapai 2 kemenangan |
| Poin kustom | Ubah poin menang jadi 2 di Turnamen | Klasemen berubah tanpa input ulang skor |
| Tie-breaker | Buat dua tim berpoin sama, ubah urutan tie-breaker | Urutan klasemen mengikuti pengaturan |
| Bracket otomatis | Semifinal dengan "Pemenang lanjut ke" = Final (Tim A), selesaikan semifinal | Pemenang muncul di slot Tim A final di halaman Playoff |
| Upload gambar | Upload logo tim (PNG ≤ 2 MB) | Logo tampil di Tim, Klasemen, Jadwal. File 3 MB atau PDF ditolak |
| MVP/Savage | Isi MVP = 2 untuk satu pemain | Muncul di halaman MVP; pemain berjumlah 0 tidak tampil |
| Draf | Matikan "Tampilkan di beranda" pada banner / "Terbitkan" pada informasi | Hilang dari halaman publik |

### Uji keamanan

1. **Akses tanpa login**: buka `/admin` di jendela incognito → harus diarahkan ke `/login`.
2. **Akun non-admin**: buat user biasa di dashboard Supabase (jangan dipromosikan), coba login → ditolak "Akun ini bukan admin".
3. **Tulis data lewat API tanpa login** (ganti nilainya):
   ```bash
   curl -i -X POST "$SUPABASE_URL/rest/v1/teams" \
     -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ANON_KEY" \
     -H "Content-Type: application/json" \
     -d '{"tournament_id":"00000000-0000-0000-0000-000000000000","name":"Peretas"}'
   ```
   Harus gagal (401/403, `row-level security`). Ulangi untuk `PATCH` dan `DELETE`.
4. **Baca profiles tanpa login**: `curl -i "$SUPABASE_URL/rest/v1/profiles?select=*" -H "apikey: $ANON_KEY"` → tidak boleh mengembalikan data.
5. **RLS aktif di semua tabel**, jalankan di SQL Editor:
   ```sql
   select tablename, rowsecurity from pg_tables where schemaname = 'public' order by 1;
   ```
   Semua baris harus `true`.
6. **Pencarian kunci rahasia**: pastikan tidak ada `service_role` di kode atau environment variable (`grep -r service_role src` harus kosong).

## 6. Struktur folder

```
supabase/schema.sql          SQL lengkap (tabel, trigger, view klasemen, RLS, Storage)
src/middleware.js            penyegaran sesi + penjaga /admin
src/lib/supabase/            klien browser, server, dan publik (anon)
src/lib/                     konstanta, format tanggal/uang, pembantu data, konfigurasi form admin
src/components/              Navbar, Footer, MatchCard, Bracket, BannerCarousel, AwardList, ui
src/components/admin/        CrudManager (CRUD generik), ImageUploader, AdminNav
src/app/(public)/            halaman publik
src/app/login/               login admin
src/app/admin/               dashboard admin (satu folder per menu)
```

## Pemecahan masalah

- **Halaman publik error / kosong**: cek `.env.local` (URL dan anon key), lalu restart `npm run dev`.
- **"Akses ditolak" di admin**: akun belum dipromosikan jadi admin (langkah 1.4) atau login dengan akun lain.
- **Gambar gagal diunggah**: bucket `tournament-assets` belum terbuat (jalankan ulang bagian Storage di `schema.sql`), atau file bukan PNG/JPG/WebP atau lebih dari 2 MB.
- **Perubahan tidak tampil di website**: halaman publik selalu mengambil data terbaru. Pastikan turnamen yang diedit adalah yang berstatus aktif.
