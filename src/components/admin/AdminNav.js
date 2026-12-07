'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const GROUPS = [
  {
    title: 'Umum',
    items: [
      { href: '/admin', label: 'Ringkasan' },
      { href: '/admin/tournaments', label: 'Turnamen' },
      { href: '/admin/banners', label: 'Banner' },
      { href: '/admin/announcements', label: 'Informasi' },
    ],
  },
  {
    title: 'Peserta',
    items: [
      { href: '/admin/teams', label: 'Tim' },
      { href: '/admin/players', label: 'Pemain' },
    ],
  },
  {
    title: 'Pertandingan',
    items: [
      { href: '/admin/matches', label: 'Jadwal & Skor Liga' },
      { href: '/admin/standings', label: 'Klasemen' },
      { href: '/admin/playoff', label: 'Bracket Playoff' },
    ],
  },
  {
    title: 'Konten',
    items: [
      { href: '/admin/awards', label: 'MVP & Savage' },
      { href: '/admin/rules', label: 'Rules' },
      { href: '/admin/prizes', label: 'Prizepool' },
    ],
  },
]

export default function AdminNav({ email }) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  async function signOut() {
    await createClient().auth.signOut()
    router.replace('/login')
    router.refresh()
  }

  const isActive = (href) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href))

  const links = (
    <div className="space-y-5">
      {GROUPS.map((group) => (
        <div key={group.title}>
          <p className="mb-1 px-3 text-[11px] font-bold uppercase tracking-widest text-slate-500">{group.title}</p>
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`block rounded-lg px-3 py-2 text-sm font-semibold ${
                isActive(item.href) ? 'bg-brand/15 text-brand' : 'text-slate-300 hover:bg-ink-700'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      ))}
    </div>
  )

  return (
    <aside className="border-b border-ink-600/60 bg-ink-900 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between px-4 py-4">
        <Link href="/admin" className="text-base font-extrabold uppercase tracking-wider text-white">
          Admin <span className="text-brand">Panel</span>
        </Link>
        <button type="button" className="btn btn-ghost px-3 lg:hidden" onClick={() => setOpen(!open)}>
          {open ? '✕' : '☰'}
        </button>
      </div>

      <div className={`${open ? 'block' : 'hidden'} px-3 pb-4 lg:block`}>
        {links}
        <div className="mt-6 border-t border-ink-600/60 pt-4">
          <p className="truncate px-3 text-xs text-slate-500">{email}</p>
          <Link href="/" target="_blank" className="mt-2 block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-ink-700">
            Lihat website ↗
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/10"
          >
            Keluar
          </button>
        </div>
      </div>
    </aside>
  )
}
