'use client'

import CrudManager, { Badge } from '@/components/admin/CrudManager'
import { formatDateTime, isoToWibInput } from '@/lib/format'

const fields = [
  { name: 'title', label: 'Judul', type: 'text', required: true },
  { name: 'content', label: 'Isi informasi', type: 'textarea', required: true },
  { name: 'image_url', label: 'Gambar (opsional)', type: 'image', folder: 'banners' },
  { name: 'published_at', label: 'Tanggal terbit (WIB)', type: 'datetime', default: isoToWibInput(new Date().toISOString()) },
  { name: 'is_published', label: 'Status', type: 'checkbox', checkboxLabel: 'Terbitkan', default: true },
]

const columns = [
  { label: 'Judul', render: (r) => <span className="font-semibold text-white">{r.title}</span> },
  { label: 'Terbit', render: (r) => formatDateTime(r.published_at) },
  { label: 'Status', render: (r) => (r.is_published ? <Badge tone="green">Terbit</Badge> : <Badge>Draf</Badge>) },
]

export default function AnnouncementsPage() {
  return (
    <CrudManager
      title="Informasi Terbaru"
      description="Pengumuman yang tampil di beranda."
      table="announcements"
      scope="tournament"
      orderBy={[{ column: 'published_at', ascending: false }]}
      fields={fields}
      columns={columns}
      rowLabel={(r) => r.title}
    />
  )
}
