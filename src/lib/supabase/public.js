import { createClient } from '@supabase/supabase-js'

// Klien anonim untuk halaman publik (tanpa sesi). Hanya bisa membaca data yang diizinkan RLS.
//
// PENTING: Next.js 14 menyimpan cache untuk setiap fetch() di server. supabase-js memakai fetch,
// jadi tanpa pengaturan di bawah ini data lama terus ditampilkan walau database sudah berubah
// lewat admin panel. `cache: 'no-store'` memaksa data selalu diambil terbaru.
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
      },
    }
  )
}
