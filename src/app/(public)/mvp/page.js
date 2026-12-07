import { createPublicClient } from '@/lib/supabase/public'
import { getActiveTournament } from '@/lib/data'
import { PageHeader, NoTournament } from '@/components/ui'
import AwardList from '@/components/AwardList'

export const metadata = { title: 'MVP' }
export const dynamic = 'force-dynamic'

export default async function MVPPage() {
  const sb = createPublicClient()
  const tournament = await getActiveTournament(sb)
  if (!tournament) return <NoTournament />

  const { data: players } = await sb
    .from('players')
    .select('id, ign, photo_url, mvp_count, teams!inner(name, short_name, logo_url, tournament_id)')
    .eq('teams.tournament_id', tournament.id)
    .gt('mvp_count', 0)
    .order('mvp_count', { ascending: false })
    .order('ign')

  return (
    <>
      <PageHeader title="Daftar MVP" subtitle="Diurutkan dari jumlah terbanyak" />
      <AwardList players={players || []} field="mvp_count" unit="MVP" />
    </>
  )
}
