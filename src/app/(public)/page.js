import Link from 'next/link'
import { loadContext, logIfError } from '@/lib/site'
import { MATCH_SELECT } from '@/lib/data'
import { formatDate, formatRupiah } from '@/lib/format'
import { STATUS_LABEL } from '@/lib/constants'
import HeroBanner from '@/components/site/HeroBanner'
import MatchTile from '@/components/site/MatchTile'
import { Empty, SectionHead, NoTournament } from '@/components/site/bits'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Beranda' }

export default async function HomePage() {
  const { sb, tournament: t } = await loadContext()
  if (!t) return <NoTournament />

  const [banners, upcoming, recent, news] = await Promise.all([
    sb.from('banners').select('*').eq('is_active', true).order('sort_order'),
    sb
      .from('matches')
      .select(MATCH_SELECT)
      .eq('tournament_id', t.id)
      .in('status', ['live', 'scheduled'])
      .order('scheduled_at', { ascending: true, nullsFirst: false })
      .limit(4),
    sb
      .from('matches')
      .select(MATCH_SELECT)
      .eq('tournament_id', t.id)
      .eq('status', 'finished')
      .order('scheduled_at', { ascending: false, nullsFirst: false })
      .limit(4),
    sb
      .from('announcements')
      .select('*')
      .eq('is_published', true)
      .or(`tournament_id.eq.${t.id},tournament_id.is.null`)
      .order('published_at', { ascending: false })
      .limit(5),
  ])
  logIfError('banners', banners.error)
  logIfError('upcoming', upcoming.error)
  logIfError('recent', recent.error)
  logIfError('news', news.error)

  const bn = banners.data || []
  const up = upcoming.data || []
  const rc = recent.data || []
  const nw = news.data || []

  const dates =
    t.start_date && t.end_date
      ? `${formatDate(t.start_date)} – ${formatDate(t.end_date)}`
      : t.start_date
        ? `Mulai ${formatDate(t.start_date)}`
        : null

  return (
    <>
      {bn.length ? (
        <HeroBanner banners={bn} />
      ) : (
        <div className="s-hero">
          <h1>{t.name}</h1>
          {t.season && <p>{t.season}</p>}
        </div>
      )}

      <div className="s-wrap">
        <div className="s-strip">
          <div>
            <span>Turnamen</span>
            <b>
              {t.name}
              {t.season ? ` · ${t.season}` : ''}
            </b>
          </div>
          {dates && (
            <div>
              <span>Tanggal</span>
              <b>{dates}</b>
            </div>
          )}
          <div>
            <span>Status</span>
            <b>{STATUS_LABEL[t.status] || t.status}</b>
          </div>
          {t.prizepool_total ? (
            <div>
              <span>Total hadiah</span>
              <b>{formatRupiah(t.prizepool_total)}</b>
            </div>
          ) : null}
        </div>

        {t.description && <p className="s-lead">{t.description}</p>}

        <section className="s-block">
          <SectionHead title="Pertandingan berikutnya" href="/schedule" linkText="Jadwal lengkap" />
          {up.length ? (
            <div className="s-matches">
              {up.map((m) => (
                <MatchTile key={m.id} match={m} showDate />
              ))}
            </div>
          ) : (
            <Empty title="Belum ada jadwal" text="Pertandingan akan tampil setelah admin menambahkan jadwal." />
          )}
        </section>

        {rc.length > 0 && (
          <section className="s-block">
            <SectionHead title="Hasil terbaru" href="/schedule" />
            <div className="s-matches">
              {rc.map((m) => (
                <MatchTile key={m.id} match={m} showDate />
              ))}
            </div>
          </section>
        )}

        <section className="s-block">
          <SectionHead title="Informasi terbaru" />
          {nw.length ? (
            <div className="s-news-list">
              {nw.map((n) => (
                <article key={n.id} className="s-news">
                  {n.image_url && <img src={n.image_url} alt="" loading="lazy" />}
                  <div>
                    <time>{formatDate(n.published_at)}</time>
                    <h3>{n.title}</h3>
                    <p>{n.content}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <Empty title="Belum ada informasi" />
          )}
        </section>

        <p className="s-cta">
          <Link href="/standings">Lihat klasemen</Link>
          <Link href="/playoff">Lihat bracket playoff</Link>
        </p>
      </div>
    </>
  )
}
