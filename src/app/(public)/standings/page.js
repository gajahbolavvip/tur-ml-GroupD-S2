import { loadContext, logIfError } from '@/lib/site'
import TeamMark from '@/components/site/TeamMark'
import { PageTitle, Empty, NoTournament } from '@/components/site/bits'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Klasemen' }

export default async function StandingsPage() {
  const { sb, tournament: t } = await loadContext()
  if (!t) return <NoTournament />

  const { data, error } = await sb.from('standings').select('*').eq('tournament_id', t.id).order('rank_no')
  logIfError('standings', error)
  const rows = data || []

  return (
    <div className="s-wrap">
      <PageTitle title="Klasemen" subtitle={`Menang ${t.win_points} poin · Kalah ${t.loss_points} poin`} />
      {rows.length ? (
        <>
          <div className="s-table-wrap">
            <table className="s-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Tim</th>
                  <th title="Pertandingan dimainkan">Main</th>
                  <th>Win</th>
                  <th>Lose</th>
                  <th title="Selisih game">+/-</th>
                  <th>Pts</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.team_id}>
                    <td>
                      <span className={`s-rank ${r.rank_no <= 3 ? 'top' : ''}`}>{r.rank_no}</span>
                    </td>
                    <td className="team">
                      <span className="s-team-cell">
                        <TeamMark team={{ name: r.team_name, short_name: r.short_name, logo_url: r.logo_url }} size={32} />
                        {r.team_name}
                      </span>
                    </td>
                    <td>{r.played}</td>
                    <td>{r.wins}</td>
                    <td>{r.losses}</td>
                    <td>{r.game_diff > 0 ? `+${r.game_diff}` : r.game_diff}</td>
                    <td className="pts">{r.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="s-note">
            Main = pertandingan dimainkan · +/- = selisih game menang dan kalah · Pts = poin. Klasemen dihitung otomatis dari
            hasil pertandingan liga yang berstatus Selesai.
          </p>
        </>
      ) : (
        <Empty title="Belum ada tim" text="Klasemen tampil setelah admin menambahkan tim." />
      )}
    </div>
  )
}
