import { loadContext, logIfError } from '@/lib/site'
import { formatRupiah } from '@/lib/format'
import { PageTitle, Empty, NoTournament } from '@/components/site/bits'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Prize Pool' }

function medal(placement = '') {
  const m = placement.match(/juara\s*(\d)/i)
  return m ? `p${m[1]}` : ''
}

export default async function PrizePage() {
  const { sb, tournament: t } = await loadContext()
  if (!t) return <NoTournament />

  const { data, error } = await sb
    .from('prizes')
    .select('*')
    .eq('tournament_id', t.id)
    .order('sort_order')
    .order('created_at')
  logIfError('prizes', error)
  const prizes = data || []

  return (
    <div className="s-wrap">
      <PageTitle title="Prize Pool" />
      {t.prizepool_total ? (
        <div className="s-total">
          <span>Total hadiah</span>
          <b>{formatRupiah(t.prizepool_total)}</b>
        </div>
      ) : null}
      {prizes.length ? (
        <div className="s-prizes">
          {prizes.map((p) => (
            <div key={p.id} className={`s-prize ${medal(p.placement)}`}>
              <h3>{p.placement}</h3>
              {p.amount !== null && p.amount !== undefined ? (
                <div className="amt">{formatRupiah(p.amount)}</div>
              ) : (
                <div className="tbd">Akan diumumkan</div>
              )}
              {p.description && <p>{p.description}</p>}
            </div>
          ))}
        </div>
      ) : (
        <Empty title="Informasi hadiah belum tersedia" text="Hadiah akan tampil setelah admin mengisinya." />
      )}
    </div>
  )
}
