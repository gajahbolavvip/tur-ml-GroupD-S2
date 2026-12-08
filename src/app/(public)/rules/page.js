import { createPublicClient } from '@/lib/supabase/public'
import { getActiveTournament } from '@/lib/data'
import { PageHeader, EmptyState, NoTournament } from '@/components/ui'

export const metadata = { title: 'Rules Turnamen' }
export const dynamic = 'force-dynamic'

export default async function RulesPage() {
  const sb = createPublicClient()
  const tournament = await getActiveTournament(sb)
  if (!tournament) return <NoTournament />

  const { data: rules } = await sb
    .from('rules')
    .select('*')
    .eq('tournament_id', tournament.id)
    .order('sort_order')
    .order('created_at')

  return (
    <>
      <PageHeader title="Rules Turnamen" subtitle="Peraturan yang berlaku untuk seluruh peserta" />
      {rules?.length ? (
        <div className="space-y-3">
          {rules.map((rule, i) => (
            <details key={rule.id} open={i === 0} className="card group p-5">
              <summary className="cursor-pointer text-base font-bold text-white">
                <span className="mr-2 text-brand">{i + 1}.</span>
                {rule.title}
              </summary>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">{rule.content}</p>
            </details>
          ))}
        </div>
      ) : (
        <EmptyState title="Rules belum tersedia" text="Peraturan akan tampil setelah admin menambahkannya." />
      )}
    </>
  )
}
