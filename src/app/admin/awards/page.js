'use client'

import CrudManager, { Thumb } from '@/components/admin/CrudManager'
import { playerFields } from '@/lib/adminFields'

const columns = [
  { label: 'Foto', render: (r) => <Thumb url={r.photo_url} /> },
  { label: 'Pemain', render: (r) => <span className="font-semibold text-white">{r.ign}</span> },
  { label: 'Tim', render: (r) => r.teams?.name || '-' },
  { label: 'MVP', render: (r) => <span className="font-bold text-brand">{r.mvp_count}</span> },
  { label: 'Savage', render: (r) => <span className="font-bold text-brand">{r.savage_count}</span> },
]

export default function AwardsPage() {
  return (
    <CrudManager
      title="MVP & Savage"
      description="Ubah jumlah MVP dan Savage lewat tombol Ubah. Pemain baru ditambahkan di sini atau di menu Pemain. Halaman publik hanya menampilkan pemain dengan jumlah lebih dari 0."
      table="players"
      select="*, teams!inner(name, tournament_id)"
      scope={{ via: 'teams' }}
      orderBy={[
        { column: 'mvp_count', ascending: false },
        { column: 'savage_count', ascending: false },
      ]}
      fields={playerFields}
      columns={columns}
      rowLabel={(r) => r.ign}
    />
  )
}
