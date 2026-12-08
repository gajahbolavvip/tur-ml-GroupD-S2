import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { createPublicClient } from '@/lib/supabase/public'
import { getActiveTournament } from '@/lib/data'

export const dynamic = 'force-dynamic'

export default async function PublicLayout({ children }) {
  const tournament = await getActiveTournament(createPublicClient())

  return (
    <>
      <Navbar name={tournament?.name} logoUrl={tournament?.logo_url} />
      <main className="container-page py-8">{children}</main>
      <Footer name={tournament?.name} />
    </>
  )
}
