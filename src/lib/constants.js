export const BUCKET = 'tournament-assets'
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'MLBB Tournament'

export const NAV_ITEMS = [
  { href: '/', label: 'Beranda' },
  { href: '/teams', label: 'Tim' },
  { href: '/schedule', label: 'Jadwal' },
  { href: '/standings', label: 'Klasemen' },
  { href: '/playoff', label: 'Playoff' },
  { href: '/mvp', label: 'MVP' },
  { href: '/savage', label: 'Savage' },
  { href: '/rules', label: 'Rules' },
  { href: '/prizepool', label: 'Prizepool' },
]

export const TIEBREAKERS = {
  game_diff: 'Selisih game',
  game_wins: 'Jumlah game menang',
  match_wins: 'Jumlah match menang',
  head_to_head: 'Head-to-head',
}

export const ROLES = ['EXP Lane', 'Jungler', 'Mid Lane', 'Gold Lane', 'Roamer', 'Coach', 'Cadangan']

export const STATUS_LABEL = {
  scheduled: 'Dijadwalkan',
  live: 'LIVE',
  finished: 'Selesai',
  upcoming: 'Akan datang',
  ongoing: 'Berlangsung',
}
