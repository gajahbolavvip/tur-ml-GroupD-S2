'use client'

import CrudManager, { Thumb } from '@/components/admin/CrudManager'
import { playerFields } from '@/lib/adminFields'

const columns = [
  { label: 'Foto', render: (r) => <Thumb url={r.photo_url} /> },
  { label: 'IGN', render: (r) => <span className="font-semibold text-white">{r.ign}</span> },
  { label: 'Tim', render: (r) => r.teams?.name || '-' },
  { label: 'Role', key: 'role' },
  { label: 'MVP', key: 'mvp_count' },
  { label: 'Savage', key: 'savage_count' },
]

export default function PlayersPage() {
  return (
    <CrudManager
      title="Pemain"
      description="Data pemain tiap tim."
      table="players"
      select="*, teams!inner(name, tournament_id)"
      scope={{ via: 'teams' }}
      orderBy={[{ column: 'ign', ascending: true }]}
      fields={playerFields}
      columns={columns}
      rowLabel={(r) => r.ign}
    />
  )
}
