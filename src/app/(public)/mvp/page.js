import { loadContext, logIfError } from '@/lib/site'
import AwardGrid from '@/components/site/AwardGrid'
import { PageTitle, NoTournament } from '@/components/site/bits'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'MVP' }

export default async function MVPPage() {
  const { sb, tournament: t } = await loadContext()
  if (!t) return <NoTournament />

  const { data, error } = await sb
    .from('players')
    .select('id,ign,photo_url,mvp_count,teams!inner(id,name,short_name,logo_url,tournament_id)')
    .eq('teams.tournament_id', t.id)
    .gt('mvp_count', 0)
    .order('mvp_count', { ascending: false })
    .order('ign')
  logIfError('mvp', error)

  return (
    <div className="s-wrap">
      <PageTitle title="MVP" />
      <AwardGrid players={data || []} field="mvp_count" unit="MVP" />
    </div>
  )
}
