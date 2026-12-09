import { loadContext, logIfError } from '@/lib/site'
import AwardGrid from '@/components/site/AwardGrid'
import { PageTitle, NoTournament } from '@/components/site/bits'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Savage' }

export default async function SavagePage() {
  const { sb, tournament: t } = await loadContext()
  if (!t) return <NoTournament />

  const { data, error } = await sb
    .from('players')
    .select('id,ign,photo_url,savage_count,teams!inner(id,name,short_name,logo_url,tournament_id)')
    .eq('teams.tournament_id', t.id)
    .gt('savage_count', 0)
    .order('savage_count', { ascending: false })
    .order('ign')
  logIfError('savage', error)

  return (
    <div className="s-wrap">
      <PageTitle title="Savage" />
      <AwardGrid players={data || []} field="savage_count" unit="Savage" />
    </div>
  )
}
