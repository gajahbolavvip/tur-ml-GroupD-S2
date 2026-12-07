import { createPublicClient } from '@/lib/supabase/public'
import { getActiveTournament } from '@/lib/data'
import { PageHeader, EmptyState, NoTournament, TeamLogo } from '@/components/ui'

export const metadata = { title: 'Tim' }
export const dynamic = 'force-dynamic'

export default async function TeamsPage() {
  const sb = createPublicClient()
  const tournament = await getActiveTournament(sb)
  if (!tournament) return <NoTournament />

  const { data: teams } = await sb
    .from('teams')
    .select('*, players(id, ign, role)')
    .eq('tournament_id', tournament.id)
    .order('name')
    .order('ign', { referencedTable: 'players' })

  return (
    <>
      <PageHeader title="Tim" subtitle={`${teams?.length ?? 0} tim peserta ${tournament.name}`} />
      {teams?.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <div key={team.id} className="card p-5">
              <div className="flex items-center gap-4">
                <TeamLogo team={team} size={72} />
                <div className="min-w-0">
                  <p className="truncate text-lg font-extrabold text-white">{team.name}</p>
                  {team.short_name && (
                    <p className="text-sm font-semibold tracking-wider text-brand">{team.short_name}</p>
                  )}
                </div>
              </div>
              {team.players?.length > 0 && (
                <details className="mt-4 border-t border-ink-600/50 pt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-slate-300">
                    Roster ({team.players.length})
                  </summary>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {team.players.map((p) => (
                      <li key={p.id} className="flex justify-between gap-3">
                        <span className="font-semibold text-white">{p.ign}</span>
                        <span className="text-slate-400">{p.role}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="Belum ada tim" text="Tim akan tampil setelah admin menambahkannya." />
      )}
    </>
  )
}
