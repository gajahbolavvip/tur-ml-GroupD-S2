import { loadContext, logIfError } from '@/lib/site'
import { MATCH_SELECT } from '@/lib/data'
import BracketView from '@/components/site/BracketView'
import { PageTitle, Empty, NoTournament } from '@/components/site/bits'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Playoff' }

export default async function PlayoffPage() {
  const { sb, tournament: t } = await loadContext()
  if (!t) return <NoTournament />

  const { data, error } = await sb
    .from('matches')
    .select(MATCH_SELECT)
    .eq('tournament_id', t.id)
    .eq('stage', 'playoff')
  logIfError('playoff', error)
  const matches = data || []

  return (
    <div className="s-wrap">
      <PageTitle title="Playoff" subtitle="Upper Bracket, Lower Bracket, dan Grand Final" />
      {matches.length ? (
        <BracketView matches={matches} />
      ) : (
        <Empty title="Bracket belum tersedia" text="Bracket playoff akan tampil setelah admin membuatnya." />
      )}
    </div>
  )
}
