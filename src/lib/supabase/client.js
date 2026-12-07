import { createBrowserClient } from '@supabase/ssr'

// Klien untuk browser (dashboard admin). Memakai sesi login admin, sehingga RLS berlaku.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
}
