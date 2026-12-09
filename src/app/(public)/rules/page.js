import { loadContext, logIfError } from '@/lib/site'
import { PageTitle, Empty, NoTournament } from '@/components/site/bits'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Peraturan' }

export default async function RulesPage() {
  const { sb, tournament: t } = await loadContext()
  if (!t) return <NoTournament />

  const { data, error } = await sb
    .from('rules')
    .select('*')
    .eq('tournament_id', t.id)
    .order('sort_order')
    .order('created_at')
  logIfError('rules', error)
  const rules = data || []

  return (
    <div className="s-wrap">
      <PageTitle title="Peraturan" subtitle="Aturan Turnamen" />
      {rules.length ? (
        <ol className="s-rules">
          {rules.map((r) => (
            <li key={r.id} className="s-rule">
              <div>
                <h3>{r.title}</h3>
                <p>{r.content}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <Empty title="Belum ada peraturan" text="Peraturan akan tampil setelah admin menambahkannya." />
      )}
    </div>
  )
}
