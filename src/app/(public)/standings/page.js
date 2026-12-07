import { createPublicClient } from '@/lib/supabase/public'
import { getActiveTournament } from '@/lib/data'
import { PageHeader, EmptyState, NoTournament, TeamLogo } from '@/components/ui'
import { TIEBREAKERS } from '@/lib/constants'

export const metadata = { title: 'Klasemen' }
export const dynamic = 'force-dynamic'

export default async function StandingsPage() {
  const sb = createPublicClient()
  const tournament = await getActiveTournament(sb)
  if (!tournament) return <NoTournament />

  const { data: rows } = await sb
    .from('standings')
    .select('*')
    .eq('tournament_id', tournament.id)
    .order('rank_no')

  const rules = [
    `Poin: menang ${tournament.win_points}, kalah ${tournament.loss_points}`,
    ...(tournament.tiebreaker_order || []).map((k, i) => `Tie-breaker ${i + 1}: ${TIEBREAKERS[k] || k}`),
  ]

  return (
    <>
      <PageHeader title="Klasemen" subtitle="Diperbarui otomatis dari hasil pertandingan liga" />

      {rows?.length ? (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-ink-600/60 text-left">
                  <th className="th w-12">#</th>
                  <th className="th">Tim</th>
                  <th className="th text-center">Main</th>
                  <th className="th text-center">Menang</th>
                  <th className="th text-center">Kalah</th>
                  <th className="th text-center">Game</th>
                  <th className="th text-center">Selisih</th>
                  <th className="th text-center">Poin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-600/40">
                {rows.map((row) => (
                  <tr key={row.team_id} className={row.rank_no <= 3 ? 'bg-brand/5' : ''}>
                    <td className="px-3 py-3 font-extrabold text-brand">{row.rank_no}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <TeamLogo
                          team={{ name: row.team_name, short_name: row.short_name, logo_url: row.logo_url }}
                          size={32}
                        />
                        <span className="font-semibold text-white">{row.team_name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center tabular-nums">{row.played}</td>
                    <td className="px-3 py-3 text-center tabular-nums">{row.wins}</td>
                    <td className="px-3 py-3 text-center tabular-nums">{row.losses}</td>
                    <td className="px-3 py-3 text-center tabular-nums">
                      {row.games_won}-{row.games_lost}
                    </td>
                    <td className="px-3 py-3 text-center tabular-nums">
                      {row.game_diff > 0 ? `+${row.game_diff}` : row.game_diff}
                    </td>
                    <td className="px-3 py-3 text-center text-base font-extrabold tabular-nums text-white">
                      {row.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-500">
            {rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </>
      ) : (
        <EmptyState title="Klasemen belum tersedia" text="Klasemen muncul setelah tim ditambahkan." />
      )}
    </>
  )
}
