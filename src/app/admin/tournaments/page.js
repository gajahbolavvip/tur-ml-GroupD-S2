'use client'

import CrudManager, { Badge, Thumb } from '@/components/admin/CrudManager'
import { formatDate, formatRupiah } from '@/lib/format'
import { STATUS_LABEL, TIEBREAKERS } from '@/lib/constants'

const fields = [
  { name: 'name', label: 'Nama turnamen', type: 'text', required: true },
  { name: 'season', label: 'Season', type: 'text', placeholder: 'mis. Season 1' },
  { name: 'description', label: 'Deskripsi', type: 'textarea' },
  { name: 'logo_url', label: 'Logo turnamen', type: 'image', folder: 'logos' },
  { name: 'start_date', label: 'Tanggal mulai', type: 'date' },
  { name: 'end_date', label: 'Tanggal selesai', type: 'date' },
  {
    name: 'status',
    label: 'Status',
    type: 'select',
    required: true,
    default: 'upcoming',
    options: [
      { value: 'upcoming', label: 'Akan datang' },
      { value: 'ongoing', label: 'Berlangsung' },
      { value: 'finished', label: 'Selesai' },
    ],
  },
  {
    name: 'is_active',
    label: 'Turnamen aktif',
    type: 'checkbox',
    checkboxLabel: 'Tampilkan di website',
    help: 'Hanya satu turnamen yang aktif. Mengaktifkan satu akan menonaktifkan yang lain.',
  },
  { name: 'win_points', label: 'Poin menang', type: 'number', min: 0, default: 3, required: true },
  { name: 'loss_points', label: 'Poin kalah', type: 'number', min: 0, default: 0, required: true },
  {
    name: 'tiebreaker_order',
    label: 'Urutan tie-breaker',
    type: 'tiebreaker',
    help: 'Dipakai saat poin sama. Head-to-head akurat untuk dua tim yang seri.',
  },
  { name: 'prizepool_total', label: 'Total prizepool (Rp)', type: 'number', min: 0, step: 1000 },
]

const columns = [
  { label: 'Logo', render: (r) => <Thumb url={r.logo_url} /> },
  { label: 'Nama', render: (r) => <span className="font-semibold text-white">{r.name}</span> },
  { label: 'Season', key: 'season' },
  { label: 'Periode', render: (r) => `${formatDate(r.start_date)} – ${formatDate(r.end_date)}` },
  { label: 'Status', render: (r) => <Badge>{STATUS_LABEL[r.status]}</Badge> },
  { label: 'Poin M/K', render: (r) => `${r.win_points}/${r.loss_points}` },
  {
    label: 'Tie-breaker',
    render: (r) => (r.tiebreaker_order || []).map((k) => TIEBREAKERS[k]).join(' → ') || '-',
  },
  { label: 'Prizepool', render: (r) => formatRupiah(r.prizepool_total) },
  { label: 'Aktif', render: (r) => (r.is_active ? <Badge tone="green">Aktif</Badge> : '-') },
]

export default function TournamentsPage() {
  return (
    <CrudManager
      title="Turnamen"
      description="Informasi turnamen, aturan poin, dan tie-breaker. Hanya satu turnamen yang aktif dan tampil di website."
      table="tournaments"
      fields={fields}
      columns={columns}
      rowLabel={(r) => r.name}
      emptyText="Belum ada turnamen. Klik + Tambah untuk membuat yang pertama."
    />
  )
}
