-- =====================================================================
-- DATA AWAL (opsional) - jalankan SETELAH schema.sql dan setelah ada turnamen aktif.
-- Aman dijalankan ulang: tiap bagian hanya mengisi jika datanya masih kosong.
-- Semua isi bisa diubah dari dashboard admin.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. PERATURAN (20 aturan)
-- ---------------------------------------------------------------------
insert into public.rules (tournament_id, title, content, sort_order)
select t.id, r.title, r.content, r.ord
from (select id from public.tournaments where is_active limit 1) t
cross join (values
  (1,  'Fair Play',            'No Cheat & No Map Hack.'),
  (2,  'Data Pemain',          'Pemain harus sesuai dengan data yang didaftarkan.'),
  (3,  'Pause',                'Masing-masing tim hanya boleh pause 2 kali dalam 1 game. Pause pertama maksimal 5 menit dan pause kedua maksimal 4 menit. Jarak antara kedua pause minimal 5 menit.'),
  (4,  'Chat In-Game',         'Dilarang chat in-game.'),
  (5,  'Taunting',             'Hanya diperbolehkan taunting recall dan emote.'),
  (6,  'Jaringan',             'Masalah jaringan dan keterlambatan menjadi tanggung jawab tim masing-masing.'),
  (7,  'Venue',                'Venue online, bebas di mana saja.'),
  (8,  'Keterlambatan',        'Maksimal dispensasi keterlambatan masuk lobby 10 menit. Melewati batas waktu, lawan menang WO.'),
  (9,  'Rematch Klasemen',     'Jika poin klasemen pada batas kelolosan imbang, diadakan rematch antara kedua tim (BO1).'),
  (10, 'Jadwal',               'Tidak ada permintaan perubahan jadwal dengan alasan apa pun. Pastikan membawa cadangan dan pemain tersedia pada jam pertandingan.'),
  (11, 'Pendaftaran',          'Pembatalan pendaftaran tidak diterima. Tim tetap harus membayar biaya pendaftaran normal.'),
  (12, 'Pergantian Pemain',    'Pergantian pemain dan nickname terakhir saat technical meeting. Setelah itu, pergantian harus dikonfirmasi kepada wasit atau panitia.'),
  (13, 'Nickname',             'Dilarang bermain menggunakan nickname yang berbeda dari data pendaftaran sebelum konfirmasi kepada wasit atau panitia.'),
  (14, 'Gangguan Jaringan',    'Jika jaringan tidak stabil sebelum menit 5, pertandingan dapat diulang dengan persetujuan lawan dan wasit, menggunakan draft hero yang sama persis.'),
  (15, 'Pertandingan Ulang',   'Untuk meminta pertandingan ulang, ajukan pause terlebih dahulu lalu sampaikan permintaan kepada wasit.'),
  (16, 'Ban Fase Grup',        'Fase grup menggunakan NORMAL BAN.'),
  (17, 'Normal Ban',           'Perempat final upper bracket dan Lower Babak 1–2 menggunakan NORMAL BAN.'),
  (18, 'Global Ban',           'Upper Semifinal, Upper Final, Lower Semifinal, Lower Final dan Grand Final menggunakan GLOBAL BAN.'),
  (19, 'Aturan Global Ban',    'GLOBAL BAN: hero yang sudah dipakai oleh tim sendiri maupun lawan tidak boleh digunakan kembali pada game berikutnya dalam seri yang sama.'),
  (20, 'Keputusan Wasit',      'Keputusan wasit dan panitia mutlak.')
) as r(ord, title, content)
where not exists (
  select 1 from public.rules x where x.tournament_id = t.id
);


-- ---------------------------------------------------------------------
-- 2. PRIZE POOL: Juara 1-3, MVP, Savage (nominal diisi admin)
-- Nominal dikosongkan, halaman publik menampilkan "Akan diumumkan"
-- sampai admin mengisinya di Dashboard > Prizepool.
-- ---------------------------------------------------------------------
insert into public.prizes (tournament_id, placement, amount, description, sort_order)
select t.id, p.placement, null, null, p.ord
from (select id from public.tournaments where is_active limit 1) t
cross join (values
  (1, 'Juara 1'),
  (2, 'Juara 2'),
  (3, 'Juara 3'),
  (4, 'MVP'),
  (5, 'Savage')
) as p(ord, placement)
where not exists (
  select 1 from public.prizes x where x.tournament_id = t.id
);


-- ---------------------------------------------------------------------
-- 3. SEMBILAN SLOT TIM (nama dan logo diganti admin di Dashboard > Tim)
-- ---------------------------------------------------------------------
insert into public.teams (tournament_id, name, short_name, seed)
select t.id, 'Tim ' || g, 'T' || g, g
from (select id from public.tournaments where is_active limit 1) t
cross join generate_series(1, 9) as g
where not exists (
  select 1 from public.teams x where x.tournament_id = t.id
);


-- ---------------------------------------------------------------------
-- 4. KERANGKA BRACKET PLAYOFF: Upper + Lower + Grand Final (14 match)
-- Sesuai format di peraturan: Upper Perempat Final (8 tim), Upper Semifinal,
-- Upper Final, Lower Babak 1-2, Lower Semifinal, Lower Final, Grand Final.
-- Tim dikosongkan (TBD). Isi tim di Dashboard > Bracket Playoff; pemenang
-- dan yang kalah naik/turun otomatis. Format BO diubah di dashboard.
--
-- Jika format playoff kamu berbeda, lewati bagian ini atau hapus match-nya
-- dari dashboard, lalu buat manual.
-- ---------------------------------------------------------------------
do $$
declare
  tid uuid;
  m uuid[] := array(select gen_random_uuid() from generate_series(1, 14));
begin
  select id into tid from public.tournaments where is_active limit 1;
  if tid is null then return; end if;
  if exists (select 1 from public.matches where tournament_id = tid and stage = 'playoff') then return; end if;

  -- (id, grup, ronde, nomor, label, BO, menang->match/slot, kalah->match/slot)
  -- Satu INSERT agar referensi antar-match valid.
  insert into public.matches
    (id, tournament_id, stage, bracket_group, round_number, match_number, round_label, best_of,
     next_match_id, next_match_slot, loser_next_match_id, loser_next_slot)
  values
    -- Upper Perempat Final
    (m[1],  tid, 'playoff', 'Upper Bracket', 1, 1,  'Perempat Final', 3, m[5],  'a', m[8],  'a'),
    (m[2],  tid, 'playoff', 'Upper Bracket', 1, 2,  'Perempat Final', 3, m[5],  'b', m[8],  'b'),
    (m[3],  tid, 'playoff', 'Upper Bracket', 1, 3,  'Perempat Final', 3, m[6],  'a', m[9],  'a'),
    (m[4],  tid, 'playoff', 'Upper Bracket', 1, 4,  'Perempat Final', 3, m[6],  'b', m[9],  'b'),
    -- Upper Semifinal
    (m[5],  tid, 'playoff', 'Upper Bracket', 2, 5,  'Semifinal',      3, m[7],  'a', m[10], 'b'),
    (m[6],  tid, 'playoff', 'Upper Bracket', 2, 6,  'Semifinal',      3, m[7],  'b', m[11], 'b'),
    -- Upper Final (pemenang ke Grand Final, kalah ke Lower Final)
    (m[7],  tid, 'playoff', 'Upper Bracket', 3, 7,  'Final',          5, m[14], 'a', m[13], 'b'),
    -- Lower Babak 1
    (m[8],  tid, 'playoff', 'Lower Bracket', 1, 8,  'Babak 1',        3, m[10], 'a', null,  null),
    (m[9],  tid, 'playoff', 'Lower Bracket', 1, 9,  'Babak 1',        3, m[11], 'a', null,  null),
    -- Lower Babak 2
    (m[10], tid, 'playoff', 'Lower Bracket', 2, 10, 'Babak 2',        3, m[12], 'a', null,  null),
    (m[11], tid, 'playoff', 'Lower Bracket', 2, 11, 'Babak 2',        3, m[12], 'b', null,  null),
    -- Lower Semifinal
    (m[12], tid, 'playoff', 'Lower Bracket', 3, 12, 'Semifinal',      3, m[13], 'a', null,  null),
    -- Lower Final
    (m[13], tid, 'playoff', 'Lower Bracket', 4, 13, 'Final',          5, m[14], 'b', null,  null),
    -- Grand Final
    (m[14], tid, 'playoff', 'Grand Final',   1, 14, 'Grand Final',    5, null,  null, null, null);
end $$;
