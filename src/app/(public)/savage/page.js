import { createPublicClient } from '@/lib/supabase/public'
import { getActiveTournament } from '@/lib/data'
import { PageHeader, NoTournament } from '@/components/ui'
import AwardList from '@/components/AwardList'

export const metadata = { title: 'Savage' }
export const dynamic = 'force-dynamic'

export default async function SavagePage() {
  const sb = createPublicClient()
  const tournament = await getActiveTournament(sb)
  if (!tournament) return <NoTournament />

  const { data: players } = await sb
    .from('players')
    .select('id, ign, photo_url, savage_count, teams!inner(name, short_name, logo_url, tournament_id)')
    .eq('teams.tournament_id', tournament.id)
    .gt('savage_count', 0)
    .order('savage_count', { ascending: false })
    .order('ign')

  return (
    <>
      <PageHeader title="Daftar Savage" subtitle="Diurutkan dari jumlah terbanyak" />
      <AwardList players={players || []} field="savage_count" unit="Savage" />
    </>
  )
}
