'use client'

import CrudManager, { Badge } from '@/components/admin/CrudManager'
import { matchFields } from '@/lib/adminFields'
import { formatDateTime } from '@/lib/format'
import { STATUS_LABEL } from '@/lib/constants'

const SELECT =
  '*, team_a:teams!matches_team_a_id_fkey(name), team_b:teams!matches_team_b_id_fkey(name)'

const columns = [
  { label: 'Jadwal', render: (r) => formatDateTime(r.scheduled_at) },
  {
    label: 'Pertandingan',
    render: (r) => (
      <span className="font-semibold text-white">
        {r.team_a?.name} <span className="mx-1 text-brand">{r.score_a} - {r.score_b}</span> {r.team_b?.name}
      </span>
    ),
  },
  { label: 'Format', render: (r) => `BO${r.best_of}` },
  { label: 'Ronde', key: 'round_label' },
  {
    label: 'Status',
    render: (r) => <Badge tone={r.status === 'finished' ? 'green' : r.status === 'live' ? 'red' : 'slate'}>{STATUS_LABEL[r.status]}</Badge>,
  },
]

export default function MatchesPage() {
  return (
    <CrudManager
      title="Jadwal & Skor Liga"
      description="Buat jadwal, pilih format BO1/BO3/BO5, lalu isi skor dan ubah status menjadi Selesai. Pemenang dan klasemen terhitung otomatis."
      table="matches"
      select={SELECT}
      scope="tournament"
      fixed={{ stage: 'league' }}
      orderBy={[{ column: 'scheduled_at', ascending: true, nullsFirst: false }]}
      fields={matchFields(false)}
      columns={columns}
      rowLabel={(r) => `${r.team_a?.name} vs ${r.team_b?.name}`}
    />
  )
}
