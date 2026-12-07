'use client'

import CrudManager, { Badge } from '@/components/admin/CrudManager'
import { matchFields, matchLabel } from '@/lib/adminFields'
import { STATUS_LABEL } from '@/lib/constants'

const SELECT =
  '*, team_a:teams!matches_team_a_id_fkey(name), team_b:teams!matches_team_b_id_fkey(name)'

const columns = [
  { label: 'Bracket', render: (r) => <span className="font-semibold text-white">{matchLabel(r)}</span> },
  {
    label: 'Pertandingan',
    render: (r) => (
      <span>
        {r.team_a?.name || 'TBD'} <span className="mx-1 text-brand">{r.score_a} - {r.score_b}</span> {r.team_b?.name || 'TBD'}
      </span>
    ),
  },
  { label: 'Format', render: (r) => `BO${r.best_of}` },
  {
    label: 'Status',
    render: (r) => <Badge tone={r.status === 'finished' ? 'green' : r.status === 'live' ? 'red' : 'slate'}>{STATUS_LABEL[r.status]}</Badge>,
  },
  { label: 'Lanjut ke', render: (r) => (r.next_match_id ? 'Ya' : '-') },
]

export default function PlayoffAdminPage() {
  return (
    <CrudManager
      title="Bracket Playoff"
      description="Buat semua match playoff, lalu hubungkan dengan 'Pemenang lanjut ke' agar pemenang naik otomatis. Untuk double elimination, isi juga 'Yang kalah turun ke'. Buat match tujuan (mis. final) lebih dulu agar bisa dipilih."
      table="matches"
      select={SELECT}
      scope="tournament"
      fixed={{ stage: 'playoff' }}
      orderBy={[
        { column: 'bracket_group', ascending: true },
        { column: 'round_number', ascending: true },
        { column: 'match_number', ascending: true },
      ]}
      fields={matchFields(true)}
      columns={columns}
      rowLabel={(r) => matchLabel(r)}
    />
  )
}
