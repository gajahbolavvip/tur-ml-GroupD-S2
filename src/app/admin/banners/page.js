'use client'

import CrudManager, { Badge, Thumb } from '@/components/admin/CrudManager'

const fields = [
  { name: 'title', label: 'Judul', type: 'text', required: true },
  { name: 'subtitle', label: 'Subjudul', type: 'text' },
  { name: 'image_url', label: 'Gambar banner', type: 'image', folder: 'banners', required: true, help: 'Disarankan rasio lebar (21:9 atau 16:9), maksimal 2 MB.' },
  { name: 'link_url', label: 'Tautan (opsional)', type: 'text', placeholder: 'https://…' },
  { name: 'sort_order', label: 'Urutan', type: 'number', default: 0, help: 'Angka kecil tampil lebih dulu.' },
  { name: 'is_active', label: 'Status', type: 'checkbox', checkboxLabel: 'Tampilkan di beranda', default: true },
]

const columns = [
  { label: 'Gambar', render: (r) => <Thumb url={r.image_url} /> },
  { label: 'Judul', render: (r) => <span className="font-semibold text-white">{r.title}</span> },
  { label: 'Subjudul', key: 'subtitle' },
  { label: 'Urutan', key: 'sort_order' },
  { label: 'Status', render: (r) => (r.is_active ? <Badge tone="green">Tampil</Badge> : <Badge>Disembunyikan</Badge>) },
]

export default function BannersPage() {
  return (
    <CrudManager
      title="Banner"
      description="Banner yang tampil di beranda. Jika ada lebih dari satu, banner berganti otomatis."
      table="banners"
      orderBy={[{ column: 'sort_order', ascending: true }, { column: 'created_at', ascending: false }]}
      fields={fields}
      columns={columns}
      rowLabel={(r) => r.title}
    />
  )
}
