import { EmptyState } from './ui'
import { TeamLogo } from './ui'

// Daftar pemain peraih MVP / Savage. `players` sudah berurutan dari jumlah terbanyak.
export default function AwardList({ players, field, unit }) {
  if (!players.length) {
    return <EmptyState title={`Belum ada data ${unit}`} text="Data akan muncul setelah admin memasukkannya." />
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {players.map((p, i) => (
        <div
          key={p.id}
          className={`card flex items-center gap-4 p-4 ${i < 3 ? 'border-brand/40' : ''}`}
        >
          <div className="relative">
            {p.photo_url ? (
              <img src={p.photo_url} alt={p.ign} className="h-20 w-20 rounded-xl bg-ink-700 object-cover" />
            ) : (
              <span className="flex h-20 w-20 items-center justify-center rounded-xl bg-ink-700 text-2xl font-black text-slate-500">
                {p.ign.slice(0, 1).toUpperCase()}
              </span>
            )}
            <span
              className={`absolute -left-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full text-xs font-black ${
                i < 3 ? 'bg-brand text-ink-950' : 'bg-ink-600 text-slate-200'
              }`}
            >
              {i + 1}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-extrabold text-white">{p.ign}</p>
            <div className="mt-1 flex items-center gap-2 text-sm text-slate-400">
              <TeamLogo team={p.teams} size={20} />
              <span className="truncate">{p.teams?.name}</span>
            </div>
          </div>
          <div className="text-center">
            <p className="text-3xl font-black tabular-nums text-brand">{p[field]}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{unit}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
