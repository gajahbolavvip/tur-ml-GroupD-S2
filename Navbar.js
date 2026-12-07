'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { NAV_ITEMS, SITE_NAME } from '@/lib/constants'

export default function Navbar({ name, logoUrl }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href))
  const linkClass = (href) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive(href) ? 'bg-brand/15 text-brand' : 'text-slate-300 hover:bg-ink-700 hover:text-white'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-ink-600/60 bg-ink-950/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)}>
          {logoUrl ? (
            <img src={logoUrl} alt="" className="h-9 w-9 rounded-lg object-cover" />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand font-black text-ink-950">
              M
            </span>
          )}
          <span className="truncate text-sm font-extrabold uppercase tracking-wider text-white sm:text-base">
            {name || SITE_NAME}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass(item.href)}>
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="btn btn-ghost px-3 lg:hidden"
          aria-label="Buka menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? '✕' : '☰'}
        </button>
      </div>

      {open && (
        <nav className="border-t border-ink-600/60 bg-ink-900 lg:hidden">
          <div className="container-page grid grid-cols-2 gap-1 py-3">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={linkClass(item.href)}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
