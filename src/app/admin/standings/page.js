'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { TIEBREAKERS } from '@/lib/constants'

export default function StandingsAdminPage() {
  const sb = useMemo(() => createClient(), [])
  const [tournaments, setTournaments] = useState([])
  const [tid, setTid] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    ;(async () => {
      const { data, error: err } = await sb
        .from('tournaments')
        .select('id, name, is_active, win_points, loss_points, tiebreaker_order')
        .order('created_at', { ascending: false })
      if (err) {
        setError(err.message)
        setLoading(false)
        return
      }
      setTournaments(data || [])
      const initial = (data || []).find((t) => t.is_active) || (data || [])[0]
      setTid(initial?.id || '')
      if (!initial) setLoading(false)
    })()
  }, [sb])

  useEffect(() => {
    if (!tid) return
    ;(async () => {
      setLoading(true)
      const { data, error: err } = await sb.from('standings').select('*').eq('tournament_id', tid).order('rank_no')
      if (err) setError(err.message)
      else setRows(data || [])
      setLoading(false)
    })()
  }, [sb, tid])

  const current = tournaments.find((t) => t.id === tid)

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-extrabold text-white">Klasemen</h1>
      <p className="mt-1 max-w-3xl text-sm text-slate-400">
        Klasemen dihitung otomatis dari pertandingan liga yang berstatus Selesai, sehingga tidak diedit langsung.
        Untuk mengubahnya: koreksi skor di <Link href="/admin/matches" className="text-brand hover:underline">Jadwal & Skor Liga</Link>,
        atur poin dan tie-breaker di <Link href="/admin/tournaments" className="text-brand hover:underline">Turnamen</Link>,
        atau isi <em>seed</em> tim di <Link href="/admin/teams" className="text-brand hover:underline">Tim</Link> sebagai penentu manual.
      </p>

      {tournaments.length > 0 && (
        <div className="mb-4 mt-6 flex flex-wrap items-center gap-3">
          <select className="input max-w-xs" value={tid} onChange={(e) => setTid(e.target.value)}>
            {tournaments.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
                {t.is_active ? ' (aktif)' : ''}
              </option>
            ))}
          </select>
          {current && (
            <span className="text-xs text-slate-500">
              Menang {current.win_points} poin · Kalah {current.loss_points} poin · Tie-breaker:{' '}
              {(current.tiebreaker_order || []).map((k) => TIEBREAKERS[k]).join(' → ') || '-'}
            </span>
          )}
        </div>
      )}

      {error && <p className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}

      {loading ? (
        <div className="card p-8 text-center text-slate-400">Memuat data…</div>
      ) : rows.length === 0 ? (
        <div className="card p-8 text-center text-slate-400">Belum ada tim di turnamen ini.</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead className="border-b border-ink-600/60 text-left">
              <tr>
                {['#', 'Tim', 'Main', 'Menang', 'Kalah', 'Game', 'Selisih', 'Poin'].map((h) => (
                  <th key={h} className="th">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-600/40">
              {rows.map((r) => (
                <tr key={r.team_id}>
                  <td className="px-3 py-3 font-bold text-brand">{r.rank_no}</td>
                  <td className="px-3 py-3 font-semibold text-white">{r.team_name}</td>
                  <td className="px-3 py-3 tabular-nums">{r.played}</td>
                  <td className="px-3 py-3 tabular-nums">{r.wins}</td>
                  <td className="px-3 py-3 tabular-nums">{r.losses}</td>
                  <td className="px-3 py-3 tabular-nums">
                    {r.games_won}-{r.games_lost}
                  </td>
                  <td className="px-3 py-3 tabular-nums">{r.game_diff}</td>
                  <td className="px-3 py-3 font-extrabold tabular-nums text-white">{r.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
