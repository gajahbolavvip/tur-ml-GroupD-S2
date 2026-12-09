import Link from 'next/link'
import { loadContext, logIfError, dayKey } from '@/lib/site'
import { MATCH_SELECT } from '@/lib/data'
import { formatDay } from '@/lib/format'
import MatchTile from '@/components/site/MatchTile'
import { PageTitle, Empty, NoTournament } from '@/components/site/bits'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Jadwal' }

export default async function SchedulePage({ searchParams }) {
  const stage = searchParams?.stage === 'playoff' ? 'playoff' : 'league'
  const { sb, tournament: t } = await loadContext()
  if (!t) return <NoTournament />

  const { data, error } = await sb
    .from('matches')
    .select(MATCH_SELECT)
    .eq('tournament_id', t.id)
    .eq('stage', stage)
    .order('scheduled_at', { ascending: true, nullsFirst: false })
    .order('match_number', { ascending: true, nullsFirst: false })
  logIfError('schedule', error)
  const matches = data || []

  // Kelompokkan per hari (WIB): Hari 1, Hari 2, dst.
  const byDay = new Map()
  const undated = []
  matches.forEach((m) => {
    const k = dayKey(m.scheduled_at)
    if (!k) return undated.push(m)
    if (!byDay.has(k)) byDay.set(k, [])
    byDay.get(k).push(m)
  })
  const days = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b))

  return (
    <div className="s-wrap">
      <PageTitle title="Jadwal" />
      <div className="s-tabs">
        <Link href="/schedule" className={stage === 'league' ? 'on' : ''}>
          Liga
        </Link>
        <Link href="/schedule?stage=playoff" className={stage === 'playoff' ? 'on' : ''}>
          Playoff
        </Link>
      </div>

      {matches.length === 0 && (
        <Empty title="Belum ada jadwal" text="Jadwal akan tampil setelah admin menambahkan pertandingan." />
      )}

      {days.map(([key, list], i) => (
        <section key={key} className="s-day">
          <div className="s-day-head">
            <b>Hari {i + 1}</b>
            <span>{formatDay(list[0].scheduled_at)}</span>
          </div>
          <div className="s-matches">
            {list.map((m) => (
              <MatchTile key={m.id} match={m} />
            ))}
          </div>
        </section>
      ))}

      {undated.length > 0 && (
        <section className="s-day">
          <div className="s-day-head">
            <b>Segera</b>
            <span>Jadwal belum ditentukan</span>
          </div>
          <div className="s-matches">
            {undated.map((m) => (
              <MatchTile key={m.id} match={m} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
