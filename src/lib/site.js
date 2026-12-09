import { createPublicClient } from '@/lib/supabase/public'
import { getActiveTournament } from '@/lib/data'

// Klien publik + turnamen aktif, dipakai semua halaman publik.
export async function loadContext() {
  const sb = createPublicClient()
  const tournament = await getActiveTournament(sb)
  return { sb, tournament }
}

// Kunci hari (YYYY-MM-DD) dalam WIB, untuk mengelompokkan jadwal per hari.
export function dayKey(iso) {
  if (!iso) return null
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso))
}

export function logIfError(label, error) {
  if (error) console.error(`${label}:`, error.message)
}
