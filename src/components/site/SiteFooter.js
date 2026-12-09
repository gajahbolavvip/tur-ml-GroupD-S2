import Link from 'next/link'

export default function SiteFooter({ name }) {
  return (
    <footer className="s-footer">
      <div className="s-wrap s-footer-row">
        <p>
          © {new Date().getFullYear()} {name}. Semua hak dilindungi.
        </p>
        <Link href="/login">Login Admin</Link>
      </div>
    </footer>
  )
}
