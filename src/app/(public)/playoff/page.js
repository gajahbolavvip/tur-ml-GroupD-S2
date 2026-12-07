import { createPublicClient } from '@/lib/supabase/public'
import { getActiveTournament, MATCH_SELECT } from '@/lib/data'
import { PageHeader, EmptyState, NoTournament } from '@/components/ui'
import Bracket from '@/components/Bracket'

export const metadata = { title: 'Playoff' }
export const dynamic = 'force-dynamic'

export default async function PlayoffPage() {
  const sb = createPublicClient()
  const tournament = await getActiveTournament(sb)
  if (!tournament) return <NoTournament />

  const { data: matches } = await sb
    .from('matches')
    .select(MATCH_SELECT)
    .eq('tournament_id', tournament.id)
    .eq('stage', 'playoff')

  return (
    <>
      <PageHeader title="Playoff" subtitle="Bracket diperbarui otomatis saat pertandingan selesai" />
      {matches?.length ? (
        <Bracket matches={matches} />
      ) : (
        <EmptyState title="Bracket playoff belum tersedia" text="Bracket akan tampil setelah admin menyusunnya." />
      )}
    </>
  )
}
