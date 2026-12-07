import Link from 'next/link'
import { SITE_NAME } from '@/lib/constants'

export default function Footer({ name }) {
  return (
    <footer className="mt-16 border-t border-ink-600/60 bg-ink-900">
      <div className="container-page flex flex-col items-center justify-between gap-2 py-6 text-xs text-slate-500 sm:flex-row">
        <p>
          © {new Date().getFullYear()} {name || SITE_NAME}. Semua hak dilindungi.
        </p>
        <Link href="/login" className="hover:text-slate-300">
          Login Admin
        </Link>
      </div>
    </footer>
  )
}
