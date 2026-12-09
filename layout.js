import { Oswald, Barlow } from 'next/font/google'
import '../site.css'
import SiteHeader from '@/components/site/SiteHeader'
import SiteFooter from '@/components/site/SiteFooter'
import { loadContext } from '@/lib/site'
import { SITE_NAME } from '@/lib/constants'

// Selalu ambil data terbaru (tidak di-cache), supaya perubahan admin langsung tampil.
export const dynamic = 'force-dynamic'

const heading = Oswald({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-heading', display: 'swap' })
const body = Barlow({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-body', display: 'swap' })

export default async function PublicLayout({ children }) {
  const { tournament } = await loadContext()
  const name = tournament?.name || SITE_NAME

  return (
    <div className={`site ${heading.variable} ${body.variable}`}>
      <SiteHeader name={name} logoUrl={tournament?.logo_url} />
      <main>{children}</main>
      <SiteFooter name={name} />
    </div>
  )
}
