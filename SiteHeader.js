'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const ITEMS = [
  { href: '/', label: 'Beranda' },
  { href: '/teams', label: 'Tim' },
  { href: '/schedule', label: 'Jadwal' },
  { href: '/standings', label: 'Klasemen' },
  { href: '/playoff', label: 'Playoff' },
  { href: '/mvp', label: 'MVP' },
  { href: '/savage', label: 'Savage' },
  { href: '/rules', label: 'Peraturan' },
  { href: '/prizepool', label: 'Prize Pool' },
]

export default function SiteHeader({ name, logoUrl }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const on = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <header className="s-header">
      <div className="s-wrap s-header-row">
        <Link href="/" className="s-brand" onClick={() => setOpen(false)}>
          {logoUrl ? <img src={logoUrl} alt="" /> : <b className="s-brand-fb">M</b>}
          <span>{name}</span>
        </Link>

        <nav className="s-nav" aria-label="Menu utama">
          {ITEMS.map((i) => (
            <Link key={i.href} href={i.href} className={on(i.href) ? 'on' : ''}>
              {i.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="s-burger"
          aria-label="Buka menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? '✕' : '☰'}
        </button>
      </div>

      {open && (
        <nav className="s-mobile" aria-label="Menu seluler">
          <div className="s-wrap">
            {ITEMS.map((i) => (
              <Link key={i.href} href={i.href} className={on(i.href) ? 'on' : ''} onClick={() => setOpen(false)}>
                {i.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
