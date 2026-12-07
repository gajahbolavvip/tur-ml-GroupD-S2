// Pembantu pengambilan data untuk halaman publik.

const TEAM_FIELDS = 'id,name,short_name,logo_url'

// Pertandingan + data kedua tim (alias team_a dan team_b)
export const MATCH_SELECT = `*, team_a:teams!matches_team_a_id_fkey(${TEAM_FIELDS}), team_b:teams!matches_team_b_id_fkey(${TEAM_FIELDS})`

export async function getActiveTournament(sb) {
  const { data, error } = await sb
    .from('tournaments')
    .select('*')
    .eq('is_active', true)
    .limit(1)
    .maybeSingle()
  if (error) console.error('getActiveTournament:', error.message)
  return data
}
