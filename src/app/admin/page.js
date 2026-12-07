'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const ITEMS = [
  { table: 'tournaments', label: 'Turnamen', href: '/admin/tournaments' },
  { table: 'teams', label: 'Tim', href: '/admin/teams' },
  { table: 'players', label: 'Pemain', href: '/admin/players' },
  { table: 'matches', label: 'Pertandingan', href: '/admin/matches' },
  { table: 'banners', label: 'Banner', href: '/admin/banners' },
  { table: 'announcements', label: 'Informasi', href: '/admin/announcements' },
  { table: 'rules', label: 'Rules', href: '/admin/rules' },
  { table: 'prizes', label: 'Hadiah', href: '/admin/prizes' },
]

const STEPS = [
  ['Turnamen', '/admin/tournaments', 'Buat turnamen, atur poin menang/kalah dan tie-breaker, lalu tandai sebagai aktif.'],
  ['Tim', '/admin/teams', 'Tambahkan tim beserta logo.'],
  ['Pemain', '/admin/players', 'Tambahkan roster tiap tim.'],
  ['Jadwal & Skor Liga', '/admin/matches', 'Buat jadwal, pilih format BO1/BO3/BO5, isi skor. Klasemen otomatis.'],
  ['Bracket Playoff', '/admin/playoff', 'Susun bracket dan hubungkan match agar pemenang naik otomatis.'],
  ['MVP & Savage', '/admin/awards', 'Isi jumlah MVP dan Savage pemain.'],
  ['Banner, Informasi, Rules, Prizepool', '/admin/banners', 'Lengkapi konten beranda dan halaman informasi.'],
]

export default function AdminHome() {
  const [counts, setCounts] = useState({})
  const [active, setActive] = useState(null)

  useEffect(() => {
    const sb = createClient()
    ;(async () => {
      const results = await Promise.all(
        ITEMS.map((i) => sb.from(i.table).select('id', { count: 'exact', head: true }))
      )
      const next = {}
      ITEMS.forEach((item, i) => {
        next[item.table] = results[i].count ?? 0
      })
      setCounts(next)
      const { data } = await sb.from('tournaments').select('name, season').eq('is_active', true).maybeSingle()
      setActive(data)
    })()
  }, [])

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-extrabold text-white">Ringkasan</h1>
      <p className="mt-1 text-sm text-slate-400">
        Turnamen aktif:{' '}
        {active ? (
          <strong className="text-brand">
            {active.name}
            {active.season ? ` · ${active.season}` : ''}
          </strong>
        ) : (
          <span className="text-red-300">belum ada. Buat dan aktifkan satu di menu Turnamen.</span>
        )}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {ITEMS.map((item) => (
          <Link key={item.table} href={item.href} className="card p-4 transition hover:border-brand/50">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{item.label}</p>
            <p className="mt-2 text-3xl font-black tabular-nums text-white">{counts[item.table] ?? '…'}</p>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 mt-10 text-lg font-bold text-white">Urutan pengisian yang disarankan</h2>
      <ol className="space-y-2">
        {STEPS.map(([name, href, text], i) => (
          <li key={name}>
            <Link href={href} className="card flex gap-4 p-4 hover:border-brand/50">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/15 font-bold text-brand">
                {i + 1}
              </span>
              <span>
                <span className="block font-semibold text-white">{name}</span>
                <span className="text-sm text-slate-400">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
