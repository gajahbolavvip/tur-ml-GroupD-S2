import { createClient } from '@supabase/supabase-js'

// Klien anonim untuk halaman publik (tanpa sesi). Hanya bisa membaca data yang diizinkan RLS.
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  )
}
