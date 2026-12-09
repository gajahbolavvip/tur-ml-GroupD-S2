import Link from 'next/link'
import { STATUS_LABEL } from '@/lib/constants'

export function PageTitle({ title, subtitle }) {
  return (
    <div className="s-title">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  )
}

export function SectionHead({ title, href, linkText }) {
  return (
    <div className="s-sec">
      <h2>{title}</h2>
      {href && <Link href={href}>{linkText || 'Lihat semua'} →</Link>}
    </div>
  )
}

export function Empty({ title = 'Belum ada data', text }) {
  return (
    <div className="s-empty">
      <b>{title}</b>
      {text && <p>{text}</p>}
    </div>
  )
}

export function NoTournament() {
  return (
    <div className="s-wrap" style={{ paddingTop: 48 }}>
      <Empty title="Belum ada turnamen aktif" text="Admin perlu membuat turnamen dan menandainya sebagai aktif di dashboard." />
    </div>
  )
}

export function Badge({ status }) {
  return (
    <span className={`s-badge ${status}`}>
      {status === 'live' && <i />}
      {STATUS_LABEL[status] || status}
    </span>
  )
}
