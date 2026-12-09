import { loadContext, logIfError } from '@/lib/site'
import TeamMark from '@/components/site/TeamMark'
import { PageTitle, Empty, NoTournament } from '@/components/site/bits'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Tim' }

export default async function TeamsPage() {
  const { sb, tournament: t } = await loadContext()
  if (!t) return <NoTournament />

  const { data, error } = await sb
    .from('teams')
    .select('id,name,short_name,logo_url,seed')
    .eq('tournament_id', t.id)
    .order('seed', { ascending: true, nullsFirst: false })
    .order('name')
  logIfError('teams', error)
  const teams = data || []

  return (
    <div className="s-wrap">
      <PageTitle title="Tim" subtitle={teams.length ? `${teams.length} tim peserta` : undefined} />
      {teams.length ? (
        <div className="s-pennants">
          {teams.map((tm) => (
            <div key={tm.id} className="s-team">
              <div className="s-pennant">
                <div className="s-pennant-top">{tm.short_name || tm.name}</div>
                <div className="s-pennant-body">
                  <TeamMark team={tm} size={76} />
                </div>
              </div>
              <p>{tm.name}</p>
            </div>
          ))}
        </div>
      ) : (
        <Empty title="Belum ada tim" text="Tim akan tampil setelah admin menambahkannya." />
      )}
    </div>
  )
}
