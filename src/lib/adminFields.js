import { ROLES } from '@/lib/constants'

export const STATUS_OPTIONS = [
  { value: 'scheduled', label: 'Dijadwalkan' },
  { value: 'live', label: 'LIVE' },
  { value: 'finished', label: 'Selesai' },
]

export const SLOT_OPTIONS = [
  { value: 'a', label: 'Slot Tim A' },
  { value: 'b', label: 'Slot Tim B' },
]

export const playerFields = [
  {
    name: 'team_id',
    label: 'Tim',
    type: 'relation',
    required: true,
    relation: { table: 'teams', scoped: true, label: (r) => r.name },
  },
  { name: 'ign', label: 'Nama pemain (IGN)', type: 'text', required: true },
  { name: 'full_name', label: 'Nama lengkap', type: 'text' },
  { name: 'role', label: 'Role', type: 'select', options: ROLES },
  { name: 'photo_url', label: 'Foto', type: 'image', folder: 'players' },
  { name: 'mvp_count', label: 'Jumlah MVP', type: 'number', min: 0, default: 0, required: true },
  { name: 'savage_count', label: 'Jumlah Savage', type: 'number', min: 0, default: 0, required: true },
]

export const matchLabel = (r) =>
  `${r.bracket_group || 'Bracket'} · R${r.round_number ?? '?'} · M${r.match_number ?? '?'}`

export function matchFields(playoff) {
  const team = (name, label) => ({
    name,
    label,
    type: 'relation',
    required: !playoff,
    help: playoff ? 'Boleh dikosongkan (TBD) sampai pemenang match sebelumnya naik otomatis.' : undefined,
    relation: { table: 'teams', scoped: true, label: (r) => r.name },
  })

  const nextMatch = (name, label) => ({
    name,
    label,
    type: 'relation',
    relation: {
      table: 'matches',
      scoped: true,
      filter: { stage: 'playoff' },
      excludeSelf: true,
      label: matchLabel,
    },
  })

  const bracket = playoff
    ? [
        { name: 'bracket_group', label: 'Grup bracket', type: 'text', required: true, placeholder: 'Upper Bracket / Lower Bracket / Grand Final' },
        { name: 'round_number', label: 'Nomor ronde', type: 'number', min: 1, required: true, default: 1 },
        { name: 'match_number', label: 'Nomor match', type: 'number', min: 1, required: true, default: 1 },
      ]
    : []

  const advance = playoff
    ? [
        {
          ...nextMatch('next_match_id', 'Pemenang lanjut ke'),
          help: 'Pemenang otomatis masuk ke match ini saat match selesai.',
        },
        { name: 'next_match_slot', label: 'Masuk sebagai', type: 'select', options: SLOT_OPTIONS },
        {
          ...nextMatch('loser_next_match_id', 'Yang kalah turun ke'),
          help: 'Khusus double elimination (lower bracket). Kosongkan jika tidak dipakai.',
        },
        { name: 'loser_next_slot', label: 'Masuk sebagai', type: 'select', options: SLOT_OPTIONS },
      ]
    : []

  return [
    ...bracket,
    { name: 'round_label', label: 'Label ronde', type: 'text', placeholder: playoff ? 'mis. Semifinal' : 'mis. Minggu 1' },
    team('team_a_id', 'Tim A'),
    team('team_b_id', 'Tim B'),
    {
      name: 'best_of',
      label: 'Format',
      type: 'select',
      required: true,
      numeric: true,
      default: 1,
      options: [
        { value: 1, label: 'BO1' },
        { value: 3, label: 'BO3' },
        { value: 5, label: 'BO5' },
      ],
    },
    { name: 'scheduled_at', label: 'Jadwal (WIB)', type: 'datetime' },
    { name: 'status', label: 'Status', type: 'select', required: true, default: 'scheduled', options: STATUS_OPTIONS },
    {
      name: 'score_a',
      label: 'Skor Tim A',
      type: 'number',
      min: 0,
      max: 3,
      required: true,
      default: 0,
    },
    {
      name: 'score_b',
      label: 'Skor Tim B',
      type: 'number',
      min: 0,
      max: 3,
      required: true,
      default: 0,
      help: 'Pemenang ditentukan otomatis saat status "Selesai". BO1 = 1 menang, BO3 = 2, BO5 = 3.',
    },
    ...advance,
  ]
}
