const TZ = 'Asia/Jakarta'

export function formatDateTime(iso) {
  if (!iso) return 'Jadwal belum ditentukan'
  const text = new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: TZ,
  }).format(new Date(iso))
  return `${text} WIB`
}

export function formatDay(iso) {
  if (!iso) return 'Jadwal belum ditentukan'
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TZ,
  }).format(new Date(iso))
}

export function formatTime(iso) {
  if (!iso) return '--:--'
  return (
    new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: TZ,
    })
      .format(new Date(iso))
      .replace('.', ':') + ' WIB'
  )
}

export function formatDate(date) {
  if (!date) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TZ,
  }).format(new Date(date))
}

export function formatRupiah(value) {
  if (value === null || value === undefined || value === '') return '-'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value))
}

// Input <input type="datetime-local"> selalu diperlakukan sebagai WIB (UTC+7),
// apa pun zona waktu browser admin, supaya jadwal konsisten.
export function isoToWibInput(iso) {
  if (!iso) return ''
  const shifted = new Date(new Date(iso).getTime() + 7 * 3600 * 1000)
  return shifted.toISOString().slice(0, 16)
}

export function wibInputToIso(value) {
  if (!value) return null
  return new Date(`${value}:00+07:00`).toISOString()
}
