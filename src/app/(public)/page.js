import Link from 'next/link'
import { createPublicClient } from '@/lib/supabase/public'
import { getActiveTournament, MATCH_SELECT } from '@/lib/data'
import BannerCarousel from '@/components/BannerCarousel'
import MatchCard from '@/components/MatchCard'
import { NoTournament, StatusBadge, TeamLogo } from '@/components/ui'
import { formatDate, formatRupiah } from '@/lib/format'

export const dynamic = 'force-dynamic'

function Section({ title, href, children }) {
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="text-xl font-extrabold uppercase tracking-wide text-white">{title}</h2>
        {href && (
          <Link href={href} className="text-sm font-semibold text-brand hover:underline">
            Lihat semua →
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

function Info({ label, children }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <div className="mt-2 text-lg font-bold text-white">{children}</div>
    </div>
  )
}

export default async function HomePage() {
  const sb = createPublicClient()
  const tournament = await getActiveTournament(sb)

  const { data: banners } = await sb
    .from('banners')
    .select('*')
    .eq('is_active', true)
    .order('sort_order')
    .order('created_at', { ascending: false })

  if (!tournament) {
    return (
      <>
        {banners?.length ? <BannerCarousel banners={banners} /> : null}
        <div className="mt-8">
          <NoTournament />
        </div>
      </>
    )
  }

  const id = tournament.id
  const [upcoming, results, standings, news, teams] = await Promise.all([
    sb
      .from('matches')
      .select(MATCH_SELECT)
      .eq('tournament_id', id)
      .in('status', ['live', 'scheduled'])
      .order('scheduled_at', { ascending: true, nullsFirst: false })
      .limit(4),
    sb
      .from('matches')
      .select(MATCH_SELECT)
      .eq('tournament_id', id)
      .eq('status', 'finished')
      .order('scheduled_at', { ascending: false })
      .limit(4),
    sb.from('standings').select('*').eq('tournament_id', id).order('rank_no').limit(5),
    sb
      .from('announcements')
      .select('*')
      .eq('is_published', true)
      .or(`tournament_id.eq.${id},tournament_id.is.null`)
      .order('published_at', { ascending: false })
      .limit(4),
    sb.from('teams').select('id', { count: 'exact', head: true }).eq('tournament_id', id),
  ])

  return (
    <>
      {banners?.length ? (
        <BannerCarousel banners={banners} />
      ) : (
        <div className="relative overflow-hidden rounded-2xl border border-ink-600/60 bg-gradient-to-br from-ink-700 via-ink-800 to-ink-900 p-8 sm:p-14">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand">{tournament.season}</p>
          <h1 className="mt-3 text-3xl font-black uppercase tracking-wide text-white sm:text-5xl">
            {tournament.name}
          </h1>
          {tournament.description && (
            <p className="mt-4 max-w-2xl text-slate-300">{tournament.description}</p>
          )}
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Info label="Status">
          <StatusBadge status={tournament.status} />
        </Info>
        <Info label="Periode">
          <span className="text-base">
            {formatDate(tournament.start_date)}
            {tournament.end_date ? ` – ${formatDate(tournament.end_date)}` : ''}
          </span>
        </Info>
        <Info label="Tim">{teams.count ?? 0} tim</Info>
        <Info label="Total Prizepool">
          <span className="text-brand">{formatRupiah(tournament.prizepool_total)}</span>
        </Info>
      </div>

      {banners?.length > 0 && tournament.description && (
        <p className="mt-6 max-w-3xl text-slate-300">{tournament.description}</p>
      )}

      <Section title="Pertandingan Berikutnya" href="/schedule">
        {upcoming.data?.length ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {upcoming.data.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">Belum ada pertandingan yang dijadwalkan.</p>
        )}
      </Section>

      <Section title="Hasil Terbaru" href="/schedule?tab=results">
        {results.data?.length ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {results.data.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">Belum ada hasil pertandingan.</p>
        )}
      </Section>

      <Section title="Klasemen Teratas" href="/standings">
        {standings.data?.length ? (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[380px] text-sm">
              <thead>
                <tr className="border-b border-ink-600/60 text-left">
                  <th className="th w-12">#</th>
                  <th className="th">Tim</th>
                  <th className="th text-center">M</th>
                  <th className="th text-center">W-L</th>
                  <th className="th text-center">Poin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-600/40">
                {standings.data.map((row) => (
                  <tr key={row.team_id}>
                    <td className="px-3 py-3 font-bold text-brand">{row.rank_no}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <TeamLogo team={{ name: row.team_name, short_name: row.short_name, logo_url: row.logo_url }} size={28} />
                        <span className="font-semibold text-white">{row.team_name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center tabular-nums">{row.played}</td>
                    <td className="px-3 py-3 text-center tabular-nums">
                      {row.wins}-{row.losses}
                    </td>
                    <td className="px-3 py-3 text-center font-extrabold tabular-nums text-white">{row.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-400">Klasemen akan muncul setelah tim ditambahkan.</p>
        )}
      </Section>

      <Section title="Informasi Terbaru">
        {news.data?.length ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {news.data.map((n) => (
              <article key={n.id} className="card overflow-hidden">
                {n.image_url && <img src={n.image_url} alt="" className="h-40 w-full object-cover" />}
                <div className="p-4">
                  <p className="text-xs text-slate-500">{formatDate(n.published_at)}</p>
                  <h3 className="mt-1 text-lg font-bold text-white">{n.title}</h3>
                  <p className="mt-2 whitespace-pre-line text-sm text-slate-300">{n.content}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">Belum ada informasi.</p>
        )}
      </Section>
    </>
  )
}
