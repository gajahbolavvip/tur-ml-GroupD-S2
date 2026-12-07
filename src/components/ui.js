import { STATUS_LABEL } from '@/lib/constants'

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-ink-600/60 pb-5">
      <div>
        <h1 className="heading">
          <span className="mr-3 inline-block h-6 w-1 rounded bg-brand align-middle" />
          {title}
        </h1>
        {subtitle && <p className="mt-2 text-sm text-slate-400">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

export function EmptyState({ title = 'Belum ada data', text }) {
  return (
    <div className="card px-6 py-14 text-center">
      <p className="text-lg font-bold text-white">{title}</p>
      {text && <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">{text}</p>}
    </div>
  )
}

export function NoTournament() {
  return (
    <EmptyState
      title="Belum ada turnamen aktif"
      text="Admin perlu membuat turnamen dan menandainya sebagai aktif di dashboard."
    />
  )
}

export function TeamLogo({ team, size = 40 }) {
  const style = { width: size, height: size }
  if (team?.logo_url) {
    return (
      <img
        src={team.logo_url}
        alt={team.name || 'Logo tim'}
        style={style}
        className="shrink-0 rounded-lg bg-ink-700 object-contain"
      />
    )
  }
  const initials = (team?.short_name || team?.name || '?').slice(0, 3).toUpperCase()
  return (
    <span
      style={style}
      className="flex shrink-0 items-center justify-center rounded-lg bg-ink-700 text-[10px] font-bold text-slate-300"
    >
      {initials}
    </span>
  )
}

const STATUS_STYLE = {
  live: 'bg-red-500/15 text-red-300',
  scheduled: 'bg-ink-600 text-slate-300',
  finished: 'bg-emerald-500/15 text-emerald-300',
  upcoming: 'bg-ink-600 text-slate-300',
  ongoing: 'bg-brand/15 text-brand',
}

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${
        STATUS_STYLE[status] || STATUS_STYLE.scheduled
      }`}
    >
      {status === 'live' && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />}
      {STATUS_LABEL[status] || status}
    </span>
  )
}
