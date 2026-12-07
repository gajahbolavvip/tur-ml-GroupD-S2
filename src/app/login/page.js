'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('error') === 'forbidden') {
      setError('Akun ini tidak memiliki akses admin.')
    }
  }, [])

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')

    const sb = createClient()
    const { data, error: signInError } = await sb.auth.signInWithPassword({ email, password })
    if (signInError) {
      setBusy(false)
      setError('Email atau password salah.')
      return
    }

    const { data: profile } = await sb.from('profiles').select('role').eq('id', data.user.id).maybeSingle()
    if (profile?.role !== 'admin') {
      await sb.auth.signOut()
      setBusy(false)
      setError('Akun ini bukan admin.')
      return
    }

    router.replace('/admin')
    router.refresh()
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={onSubmit} className="card w-full max-w-sm p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold uppercase tracking-wide text-white">Login Admin</h1>
        <p className="mt-1 text-sm text-slate-400">Khusus pengelola turnamen.</p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        {error && <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}

        <button className="btn btn-primary mt-6 w-full" disabled={busy}>
          {busy ? 'Memproses…' : 'Masuk'}
        </button>
        <Link href="/" className="mt-4 block text-center text-sm text-slate-400 hover:text-white">
          ← Kembali ke website
        </Link>
      </form>
    </div>
  )
}
