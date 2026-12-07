import './globals.css'
import { SITE_NAME } from '@/lib/constants'

export const metadata = {
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: 'Website turnamen Mobile Legends: jadwal, klasemen, playoff, MVP, dan Savage.',
}

export const viewport = {
  themeColor: '#060A13',
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen">{children}</body>
    </html>
  )
}
