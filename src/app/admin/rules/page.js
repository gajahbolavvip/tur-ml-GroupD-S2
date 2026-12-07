'use client'

import CrudManager from '@/components/admin/CrudManager'

const fields = [
  { name: 'title', label: 'Judul bagian', type: 'text', required: true, placeholder: 'mis. Format Pertandingan' },
  { name: 'content', label: 'Isi peraturan', type: 'textarea', required: true, rows: 8 },
  { name: 'sort_order', label: 'Urutan', type: 'number', default: 0, help: 'Angka kecil tampil lebih dulu.' },
]

const columns = [
  { label: 'Urutan', key: 'sort_order' },
  { label: 'Judul', render: (r) => <span className="font-semibold text-white">{r.title}</span> },
  { label: 'Isi', render: (r) => <span className="line-clamp-2 max-w-md text-slate-400">{r.content}</span> },
]

export default function RulesAdminPage() {
  return (
    <CrudManager
      title="Rules Turnamen"
      description="Peraturan dibagi per bagian dan tampil sebagai daftar yang bisa dibuka-tutup."
      table="rules"
      scope="tournament"
      orderBy={[{ column: 'sort_order', ascending: true }, { column: 'created_at', ascending: true }]}
      fields={fields}
      columns={columns}
      rowLabel={(r) => r.title}
    />
  )
}
