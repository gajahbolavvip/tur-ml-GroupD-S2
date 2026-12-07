import { createPublicClient } from '@/lib/supabase/public'
import { getActiveTournament } from '@/lib/data'
import { PageHeader, EmptyState, NoTournament } from '@/components/ui'
import { formatRupiah } from '@/lib/format'

export const metadata = { title: 'Prizepool' }
export const dynamic = 'force-dynamic'

export default async function PrizepoolPage() {
  const sb = createPublicClient()
  const tournament = await getActiveTournament(sb)
  if (!tournament) return <NoTournament />

  const { data: prizes } = await sb
    .from('prizes')
    .select('*')
    .eq('tournament_id', tournament.id)
    .order('sort_order')
    .order('created_at')

  return (
    <>
      <PageHeader title="Prizepool" subtitle={tournament.name} />

      {tournament.prizepool_total != null && (
        <div className="card mb-6 bg-gradient-to-br from-ink-700 to-ink-800 p-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Total Hadiah</p>
          <p className="mt-3 text-4xl font-black tabular-nums text-brand sm:text-6xl">
            {formatRupiah(tournament.prizepool_total)}
          </p>
        </div>
      )}

      {prizes?.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {prizes.map((p, i) => (
            <div key={p.id} className={`card p-5 ${i === 0 ? 'border-brand/50' : ''}`}>
              <p className="text-sm font-bold uppercase tracking-wider text-brand">{p.placement}</p>
              {p.amount != null && (
                <p className="mt-2 text-2xl font-extrabold tabular-nums text-white">{formatRupiah(p.amount)}</p>
              )}
              {p.description && <p className="mt-2 text-sm text-slate-400">{p.description}</p>}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="Informasi hadiah belum tersedia" text="Rincian hadiah akan tampil setelah admin menambahkannya." />
      )}
    </>
  )
}
