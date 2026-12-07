'use client'

import CrudManager from '@/components/admin/CrudManager'
import { formatRupiah } from '@/lib/format'

const fields = [
  { name: 'placement', label: 'Peringkat', type: 'text', required: true, placeholder: 'mis. Juara 1' },
  { name: 'amount', label: 'Hadiah uang (Rp)', type: 'number', min: 0, step: 1000 },
  { name: 'description', label: 'Keterangan', type: 'text', placeholder: 'mis. Trofi + merchandise' },
  { name: 'sort_order', label: 'Urutan', type: 'number', default: 0, help: 'Angka kecil tampil lebih dulu.' },
]

const columns = [
  { label: 'Urutan', key: 'sort_order' },
  { label: 'Peringkat', render: (r) => <span className="font-semibold text-white">{r.placement}</span> },
  { label: 'Hadiah', render: (r) => formatRupiah(r.amount) },
  { label: 'Keterangan', key: 'description' },
]

export default function PrizesAdminPage() {
  return (
    <CrudManager
      title="Prizepool"
      description="Rincian hadiah per peringkat. Total prizepool diatur di menu Turnamen."
      table="prizes"
      scope="tournament"
      orderBy={[{ column: 'sort_order', ascending: true }, { column: 'created_at', ascending: true }]}
      fields={fields}
      columns={columns}
      rowLabel={(r) => r.placement}
    />
  )
}
