'use client'

import CrudManager, { Thumb } from '@/components/admin/CrudManager'

const fields = [
  { name: 'name', label: 'Nama tim', type: 'text', required: true },
  { name: 'short_name', label: 'Singkatan', type: 'text', placeholder: 'mis. ONIC' },
  { name: 'logo_url', label: 'Logo', type: 'image', folder: 'logos' },
  {
    name: 'seed',
    label: 'Seed (penentu manual)',
    type: 'number',
    min: 1,
    help: 'Opsional. Dipakai hanya jika poin dan semua tie-breaker sama. Angka kecil = peringkat lebih tinggi.',
  },
]

const columns = [
  { label: 'Logo', render: (r) => <Thumb url={r.logo_url} /> },
  { label: 'Nama', render: (r) => <span className="font-semibold text-white">{r.name}</span> },
  { label: 'Singkatan', key: 'short_name' },
  { label: 'Seed', key: 'seed' },
]

export default function TeamsPage() {
  return (
    <CrudManager
      title="Tim"
      description="Tim peserta untuk turnamen yang dipilih."
      table="teams"
      scope="tournament"
      orderBy={[{ column: 'name', ascending: true }]}
      fields={fields}
      columns={columns}
      rowLabel={(r) => r.name}
    />
  )
}
