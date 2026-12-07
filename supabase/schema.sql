-- =====================================================================
-- WEBSITE TURNAMEN MOBILE LEGENDS - SKEMA SUPABASE
-- Cara pakai: Supabase > SQL Editor > New query > tempel semua > Run
-- File ini aman dijalankan ulang (idempotent) selama struktur tabel
-- belum kamu ubah manual.
-- =====================================================================


-- =====================================================================
-- 1. FUNCTION PEMBANTU
-- =====================================================================

-- Mengisi kolom updated_at otomatis
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end $$;


-- =====================================================================
-- 2. TABEL
-- =====================================================================

-- ---------- profiles: role user (admin / user) ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  role        text not null default 'user' check (role in ('user', 'admin')),
  created_at  timestamptz not null default now()
);

-- Cek admin. SECURITY DEFINER agar tidak terkena RLS profiles sendiri.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Otomatis buat profil (role 'user') saat ada akun baru
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profil untuk akun yang sudah ada sebelum skema ini dijalankan
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;


-- ---------- tournaments ----------
create table if not exists public.tournaments (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  season           text,
  description      text,
  logo_url         text,
  start_date       date,
  end_date         date,
  status           text not null default 'upcoming'
                   check (status in ('upcoming', 'ongoing', 'finished')),
  is_active        boolean not null default false,   -- hanya satu yang aktif
  win_points       smallint not null default 3 check (win_points >= 0),
  loss_points      smallint not null default 0 check (loss_points >= 0),
  -- Urutan tie-breaker setelah poin. Pilihan:
  -- game_diff, game_wins, match_wins, head_to_head
  tiebreaker_order text[] not null
                   default array['game_diff', 'game_wins', 'head_to_head']::text[]
                   check (tiebreaker_order <@ array['game_diff', 'game_wins', 'match_wins', 'head_to_head']::text[]),
  prizepool_total  bigint check (prizepool_total is null or prizepool_total >= 0),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint tournaments_dates_ok
    check (start_date is null or end_date is null or end_date >= start_date)
);

-- Hanya boleh ada satu turnamen aktif
create unique index if not exists tournaments_one_active
  on public.tournaments (is_active) where is_active;

create or replace function public.tournaments_single_active()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_active then
    update public.tournaments
       set is_active = false
     where is_active and id <> new.id;
  end if;
  return new;
end $$;

drop trigger if exists trg_tournaments_single_active on public.tournaments;
create trigger trg_tournaments_single_active
  before insert or update of is_active on public.tournaments
  for each row execute function public.tournaments_single_active();


-- ---------- teams ----------
create table if not exists public.teams (
  id             uuid primary key default gen_random_uuid(),
  tournament_id  uuid not null references public.tournaments (id) on delete cascade,
  name           text not null,
  short_name     text,
  logo_url       text,
  seed           smallint,   -- penentu manual jika semua tie-breaker masih sama (kecil = lebih tinggi)
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (tournament_id, name)
);


-- ---------- players (termasuk jumlah MVP & Savage) ----------
create table if not exists public.players (
  id            uuid primary key default gen_random_uuid(),
  team_id       uuid not null references public.teams (id) on delete cascade,
  ign           text not null,       -- nama in-game
  full_name     text,
  role          text,                -- mis. Gold Lane, Jungler, Coach
  photo_url     text,
  mvp_count     integer not null default 0 check (mvp_count >= 0),
  savage_count  integer not null default 0 check (savage_count >= 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);


-- ---------- matches (liga + playoff) ----------
-- Catatan: FK ke teams memakai NO ACTION. Tim yang masih punya
-- pertandingan tidak bisa dihapus sebelum pertandingannya dihapus.
create table if not exists public.matches (
  id                   uuid primary key default gen_random_uuid(),
  tournament_id        uuid not null references public.tournaments (id) on delete cascade,
  stage                text not null default 'league' check (stage in ('league', 'playoff')),
  round_label          text,                       -- mis. "Minggu 1", "Semifinal"
  team_a_id            uuid references public.teams (id),
  team_b_id            uuid references public.teams (id),
  best_of              smallint not null default 1 check (best_of in (1, 3, 5)),
  score_a              smallint not null default 0 check (score_a >= 0),
  score_b              smallint not null default 0 check (score_b >= 0),
  status               text not null default 'scheduled'
                       check (status in ('scheduled', 'live', 'finished')),
  winner_id            uuid references public.teams (id),   -- diisi otomatis oleh trigger
  scheduled_at         timestamptz,
  -- Kolom bracket playoff
  bracket_group        text,                       -- mis. Upper Bracket, Lower Bracket, Grand Final
  round_number         smallint,
  match_number         smallint,
  next_match_id        uuid references public.matches (id) on delete set null,
  next_match_slot      text check (next_match_slot in ('a', 'b')),
  loser_next_match_id  uuid references public.matches (id) on delete set null,
  loser_next_slot      text check (loser_next_slot in ('a', 'b')),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  constraint matches_teams_differ
    check (team_a_id is null or team_b_id is null or team_a_id <> team_b_id),
  constraint matches_league_needs_teams
    check (stage = 'playoff' or (team_a_id is not null and team_b_id is not null)),
  constraint matches_no_self_next
    check (next_match_id is distinct from id and loser_next_match_id is distinct from id)
);

-- Validasi skor + tentukan pemenang otomatis
create or replace function public.matches_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  need int;
begin
  new.updated_at := now();
  need := (new.best_of + 1) / 2;   -- BO1=1, BO3=2, BO5=3

  -- Tim harus berasal dari turnamen yang sama
  if new.team_a_id is not null and not exists (
    select 1 from public.teams where id = new.team_a_id and tournament_id = new.tournament_id
  ) then
    raise exception 'Tim A bukan bagian dari turnamen ini';
  end if;
  if new.team_b_id is not null and not exists (
    select 1 from public.teams where id = new.team_b_id and tournament_id = new.tournament_id
  ) then
    raise exception 'Tim B bukan bagian dari turnamen ini';
  end if;

  if new.score_a > need or new.score_b > need then
    raise exception 'Skor tidak valid: maksimal % untuk format BO%', need, new.best_of;
  end if;

  if new.status = 'finished' then
    if new.team_a_id is null or new.team_b_id is null then
      raise exception 'Pertandingan belum bisa selesai: kedua tim harus sudah ditentukan';
    end if;
    if new.score_a = need and new.score_b < need then
      new.winner_id := new.team_a_id;
    elsif new.score_b = need and new.score_a < need then
      new.winner_id := new.team_b_id;
    else
      raise exception 'Skor tidak valid untuk BO%: salah satu tim harus mencapai % kemenangan', new.best_of, need;
    end if;
  else
    new.winner_id := null;
  end if;

  return new;
end $$;

drop trigger if exists trg_matches_before_write on public.matches;
create trigger trg_matches_before_write
  before insert or update on public.matches
  for each row execute function public.matches_before_write();

-- Pemenang (dan yang kalah, untuk lower bracket) naik otomatis di bracket playoff
create or replace function public.matches_advance_bracket()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  loser uuid;
begin
  if new.stage <> 'playoff' or new.status <> 'finished' or new.winner_id is null then
    return null;
  end if;

  loser := case when new.winner_id = new.team_a_id then new.team_b_id else new.team_a_id end;

  if new.next_match_id is not null and new.next_match_slot is not null then
    if new.next_match_slot = 'a' then
      update public.matches set team_a_id = new.winner_id where id = new.next_match_id;
    else
      update public.matches set team_b_id = new.winner_id where id = new.next_match_id;
    end if;
  end if;

  if new.loser_next_match_id is not null and new.loser_next_slot is not null then
    if new.loser_next_slot = 'a' then
      update public.matches set team_a_id = loser where id = new.loser_next_match_id;
    else
      update public.matches set team_b_id = loser where id = new.loser_next_match_id;
    end if;
  end if;

  return null;
end $$;

drop trigger if exists trg_matches_advance_bracket on public.matches;
create trigger trg_matches_advance_bracket
  after insert or update on public.matches
  for each row execute function public.matches_advance_bracket();


-- ---------- banners (beranda) ----------
create table if not exists public.banners (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  subtitle    text,
  image_url   text not null,
  link_url    text,
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);


-- ---------- announcements (informasi terbaru) ----------
create table if not exists public.announcements (
  id             uuid primary key default gen_random_uuid(),
  tournament_id  uuid references public.tournaments (id) on delete cascade,
  title          text not null,
  content        text not null,
  image_url      text,
  is_published   boolean not null default true,
  published_at   timestamptz not null default now(),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);


-- ---------- rules ----------
create table if not exists public.rules (
  id             uuid primary key default gen_random_uuid(),
  tournament_id  uuid not null references public.tournaments (id) on delete cascade,
  title          text not null,
  content        text not null,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);


-- ---------- prizes ----------
create table if not exists public.prizes (
  id             uuid primary key default gen_random_uuid(),
  tournament_id  uuid not null references public.tournaments (id) on delete cascade,
  placement      text not null,        -- mis. Juara 1
  amount         bigint check (amount is null or amount >= 0),
  description    text,                 -- mis. trofi, merchandise
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);


-- =====================================================================
-- 3. TRIGGER updated_at
-- (matches sudah mengisi updated_at lewat matches_before_write)
-- =====================================================================
do $$
declare t text;
begin
  foreach t in array array['tournaments', 'teams', 'players', 'banners',
                           'announcements', 'rules', 'prizes'] loop
    execute format('drop trigger if exists %I on public.%I', 'trg_' || t || '_updated_at', t);
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      'trg_' || t || '_updated_at', t);
  end loop;
end $$;


-- =====================================================================
-- 4. INDEX
-- =====================================================================
create index if not exists teams_tournament_idx         on public.teams (tournament_id);
create index if not exists players_team_idx             on public.players (team_id);
create index if not exists players_mvp_idx              on public.players (mvp_count desc) where mvp_count > 0;
create index if not exists players_savage_idx           on public.players (savage_count desc) where savage_count > 0;
create index if not exists matches_tournament_stage_idx on public.matches (tournament_id, stage, scheduled_at);
create index if not exists matches_team_a_idx           on public.matches (team_a_id);
create index if not exists matches_team_b_idx           on public.matches (team_b_id);
create index if not exists matches_winner_idx           on public.matches (winner_id);
create index if not exists matches_next_idx             on public.matches (next_match_id);
create index if not exists matches_loser_next_idx       on public.matches (loser_next_match_id);
create index if not exists banners_active_idx           on public.banners (is_active, sort_order);
create index if not exists announcements_idx            on public.announcements (tournament_id, published_at desc);
create index if not exists rules_idx                    on public.rules (tournament_id, sort_order);
create index if not exists prizes_idx                   on public.prizes (tournament_id, sort_order);


-- =====================================================================
-- 5. VIEW KLASEMEN (otomatis dari pertandingan liga yang selesai)
-- Urutan: poin, lalu tie-breaker sesuai tournaments.tiebreaker_order,
-- lalu seed manual, lalu nama tim.
-- =====================================================================
create or replace view public.standings
with (security_invoker = true) as
with finished as (
  select * from public.matches
  where stage = 'league' and status = 'finished' and winner_id is not null
),
team_games as (
  select team_a_id as team_id, winner_id, score_a as games_for, score_b as games_against
  from finished
  union all
  select team_b_id, winner_id, score_b, score_a
  from finished
),
base as (
  select
    t.id as team_id,
    t.tournament_id,
    t.name as team_name,
    t.short_name,
    t.logo_url,
    t.seed,
    tr.win_points,
    tr.loss_points,
    tr.tiebreaker_order,
    count(g.team_id)::int as played,
    (count(*) filter (where g.winner_id = t.id))::int as wins,
    (count(g.team_id) - count(*) filter (where g.winner_id = t.id))::int as losses,
    coalesce(sum(g.games_for), 0)::int as games_won,
    coalesce(sum(g.games_against), 0)::int as games_lost
  from public.teams t
  join public.tournaments tr on tr.id = t.tournament_id
  left join team_games g on g.team_id = t.id
  group by t.id, tr.id
),
scored as (
  select
    b.*,
    (b.wins * b.win_points + b.losses * b.loss_points)::int as points,
    (b.games_won - b.games_lost)::int as game_diff
  from base b
),
h2h as (
  -- kemenangan atas tim yang poinnya sama
  select f.winner_id as team_id, count(*)::int as h2h_wins
  from finished f
  join scored a on a.team_id = f.team_a_id
  join scored b on b.team_id = f.team_b_id
  where a.points = b.points
  group by f.winner_id
),
ranked as (
  select s.*, coalesce(h.h2h_wins, 0) as h2h_wins
  from scored s
  left join h2h h on h.team_id = s.team_id
),
keyed as (
  select
    r.*,
    array[r.points::bigint] || array(
      select (case u.crit
                when 'game_diff'    then r.game_diff
                when 'game_wins'    then r.games_won
                when 'match_wins'   then r.wins
                when 'head_to_head' then r.h2h_wins
                else 0
              end)::bigint
      from unnest(r.tiebreaker_order) with ordinality as u(crit, ord)
      order by u.ord
    ) as sort_key
  from ranked r
)
select
  k.tournament_id,
  k.team_id,
  k.team_name,
  k.short_name,
  k.logo_url,
  (row_number() over (
     partition by k.tournament_id
     order by k.sort_key desc, k.seed asc nulls last, k.team_name asc
  ))::int as rank_no,
  k.played,
  k.wins,
  k.losses,
  k.games_won,
  k.games_lost,
  k.game_diff,
  k.points
from keyed k;


-- =====================================================================
-- 6. HAK AKSES DASAR (RLS tetap menjadi penjaga utama)
-- =====================================================================
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;

-- profiles: tidak boleh dibaca anon, tidak boleh diubah dari aplikasi
revoke all on public.profiles from anon;
revoke insert, update, delete on public.profiles from authenticated;
-- view klasemen: baca saja
revoke insert, update, delete on public.standings from authenticated;


-- =====================================================================
-- 7. ROW LEVEL SECURITY
-- =====================================================================

-- ---------- profiles: user hanya boleh membaca profilnya sendiri ----------
alter table public.profiles enable row level security;

drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
-- Tidak ada policy insert/update/delete: role hanya diubah lewat SQL Editor.

-- ---------- Tabel konten: RLS aktif + admin boleh tulis ----------
do $$
declare t text;
begin
  foreach t in array array['tournaments', 'teams', 'players', 'matches',
                           'banners', 'announcements', 'rules', 'prizes'] loop
    execute format('alter table public.%I enable row level security', t);

    execute format('drop policy if exists %I on public.%I', 'admin_insert_' || t, t);
    execute format(
      'create policy %I on public.%I for insert to authenticated with check ((select public.is_admin()))',
      'admin_insert_' || t, t);

    execute format('drop policy if exists %I on public.%I', 'admin_update_' || t, t);
    execute format(
      'create policy %I on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      'admin_update_' || t, t);

    execute format('drop policy if exists %I on public.%I', 'admin_delete_' || t, t);
    execute format(
      'create policy %I on public.%I for delete to authenticated using ((select public.is_admin()))',
      'admin_delete_' || t, t);
  end loop;
end $$;

-- ---------- Baca publik untuk data yang selalu tampil ----------
do $$
declare t text;
begin
  foreach t in array array['tournaments', 'teams', 'players', 'matches', 'rules', 'prizes'] loop
    execute format('drop policy if exists %I on public.%I', 'public_read_' || t, t);
    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (true)',
      'public_read_' || t, t);
  end loop;
end $$;

-- ---------- Baca publik bersyarat: hanya yang aktif / dipublikasikan ----------
drop policy if exists public_read_banners on public.banners;
create policy public_read_banners on public.banners
  for select to anon, authenticated
  using (is_active or (select public.is_admin()));

drop policy if exists public_read_announcements on public.announcements;
create policy public_read_announcements on public.announcements
  for select to anon, authenticated
  using (is_published or (select public.is_admin()));


-- =====================================================================
-- 8. SUPABASE STORAGE (logo, foto pemain, banner)
-- Bucket publik: gambar bisa dilihat lewat URL tanpa login.
-- Hanya admin yang boleh upload, ubah, dan hapus.
-- Batas 2 MB per file; hanya PNG, JPEG, dan WebP (SVG sengaja tidak
-- diizinkan karena bisa memuat script).
-- Saran folder: logos/, players/, banners/
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tournament-assets', 'tournament-assets', true, 2097152,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists assets_admin_select on storage.objects;
create policy assets_admin_select on storage.objects
  for select to authenticated
  using (bucket_id = 'tournament-assets' and (select public.is_admin()));

drop policy if exists assets_admin_insert on storage.objects;
create policy assets_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'tournament-assets' and (select public.is_admin()));

drop policy if exists assets_admin_update on storage.objects;
create policy assets_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'tournament-assets' and (select public.is_admin()))
  with check (bucket_id = 'tournament-assets' and (select public.is_admin()));

drop policy if exists assets_admin_delete on storage.objects;
create policy assets_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'tournament-assets' and (select public.is_admin()));


-- =====================================================================
-- 9. DATA AWAL (opsional): satu turnamen aktif agar website punya induk data
-- =====================================================================
insert into public.tournaments (name, season, status, is_active)
select 'Mobile Legends Tournament', 'Season 1', 'upcoming', true
where not exists (select 1 from public.tournaments);


-- =====================================================================
-- 10. JADIKAN AKUNMU ADMIN
-- Buat user dulu di Authentication > Users > Add user, lalu jalankan
-- baris di bawah (hapus tanda -- dan ganti emailnya) di query terpisah.
-- =====================================================================
-- update public.profiles set role = 'admin' where email = 'EMAIL_ADMIN_KAMU';


-- =====================================================================
-- 11. PENGECEKAN (opsional, jalankan terpisah setelah semuanya selesai)
-- =====================================================================
-- Semua tabel harus rowsecurity = true:
-- select tablename, rowsecurity from pg_tables where schemaname = 'public' order by 1;
--
-- Daftar policy:
-- select tablename, policyname, cmd from pg_policies where schemaname = 'public' order by 1, 3;
--
-- Admin terdaftar:
-- select email, role from public.profiles;
