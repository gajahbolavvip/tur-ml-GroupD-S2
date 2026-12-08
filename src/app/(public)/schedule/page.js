import Link from 'next/link'
import { createPublicClient } from '@/lib/supabase/public'
import { getActiveTournament, MATCH_SELECT } from '@/lib/data'
import { PageHeader, EmptyState, NoTournament } from '@/components/ui'
import MatchCard from '@/components/MatchCard'
import { formatDay } from '@/lib/format'

export const metadata = { title: 'Jadwal & Hasil' }
export const dynamic = 'force-dynamic'

export default async function SchedulePage({ searchParams }) {
  const tab = searchParams?.tab === 'results' ? 'results' : 'upcoming'
  const sb = createPublicClient()
  const tournament = await getActiveTournament(sb)
  if (!tournament) return <NoTournament />

  let query = sb.from('matches').select(MATCH_SELECT).eq('tournament_id', tournament.id)
  query =
    tab === 'results'
      ? query.eq('status', 'finished').order('scheduled_at', { ascending: false })
      : query.neq('status', 'finished').order('scheduled_at', { ascending: true, nullsFirst: false })

  const { data: matches } = await query

  const groups = []
  const index = {}
  ;(matches || []).forEach((m) => {
    const key = formatDay(m.scheduled_at)
    if (index[key] === undefined) {
      index[key] = groups.length
      groups.push({ day: key, items: [] })
    }
    groups[index[key]].items.push(m)
  })

  const tabClass = (active) =>
    `rounded-lg px-4 py-2 text-sm font-semibold ${
      active ? 'bg-brand text-ink-950' : 'border border-ink-500 text-slate-300 hover:bg-ink-700'
    }`

  return (
    <>
      <PageHeader title="Jadwal & Hasil" subtitle="Semua waktu dalam WIB">
        <div className="flex gap-2">
          <Link href="/schedule" className={tabClass(tab === 'upcoming')}>
            Jadwal
          </Link>
          <Link href="/schedule?tab=results" className={tabClass(tab === 'results')}>
            Hasil
          </Link>
        </div>
      </PageHeader>

      {groups.length ? (
        <div className="space-y-8">
          {groups.map((g) => (
            <section key={g.day}>
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-brand">{g.day}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {g.items.map((m) => (
                  <MatchCard key={m.id} match={m} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState
          title={tab === 'results' ? 'Belum ada hasil pertandingan' : 'Belum ada jadwal'}
          text="Data akan muncul setelah admin memasukkannya."
        />
      )}
    </>
  )
}
