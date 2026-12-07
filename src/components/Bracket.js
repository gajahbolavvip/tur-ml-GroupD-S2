import { TeamLogo, StatusBadge } from './ui'

function groupRank(name = '') {
  const n = name.toLowerCase()
  if (n.includes('upper')) return 0
  if (n.includes('lower')) return 1
  if (n.includes('final')) return 2
  return 3
}

function BracketMatch({ match }) {
  const done = match.status === 'finished'
  const started = match.status !== 'scheduled'

  const row = (team, score) => {
    const win = done && team && match.winner_id === team.id
    return (
      <div
        className={`flex items-center justify-between gap-2 px-3 py-2 ${
          win ? 'bg-brand/10' : ''
        } ${done && !win ? 'opacity-60' : ''}`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <TeamLogo team={team} size={24} />
          <span className={`truncate text-sm font-semibold ${win ? 'text-brand' : 'text-white'}`}>
            {team?.name || 'TBD'}
          </span>
        </div>
        <span className="text-sm font-extrabold tabular-nums text-white">{started ? score : '-'}</span>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-ink-600/50 px-3 py-1.5 text-[11px] text-slate-400">
        <span>
          {match.match_number ? `Match ${match.match_number} · ` : ''}BO{match.best_of}
        </span>
        <StatusBadge status={match.status} />
      </div>
      {row(match.team_a, match.score_a)}
      <div className="border-t border-ink-600/40" />
      {row(match.team_b, match.score_b)}
    </div>
  )
}

export default function Bracket({ matches }) {
  const groups = {}
  matches.forEach((m) => {
    const name = m.bracket_group || 'Playoff'
    if (!groups[name]) groups[name] = []
    groups[name].push(m)
  })

  const names = Object.keys(groups).sort(
    (a, b) => groupRank(a) - groupRank(b) || a.localeCompare(b)
  )

  return (
    <div className="space-y-10">
      {names.map((name) => {
        const rounds = {}
        groups[name].forEach((m) => {
          const r = m.round_number ?? 0
          if (!rounds[r]) rounds[r] = []
          rounds[r].push(m)
        })
        const keys = Object.keys(rounds)
          .map(Number)
          .sort((a, b) => a - b)

        return (
          <section key={name}>
            <h2 className="mb-4 text-lg font-extrabold uppercase tracking-wide text-white">{name}</h2>
            <div className="overflow-x-auto pb-3">
              <div className="flex min-w-max gap-6">
                {keys.map((r) => {
                  const list = [...rounds[r]].sort((a, b) => (a.match_number ?? 0) - (b.match_number ?? 0))
                  return (
                    <div key={r} className="flex w-64 flex-col justify-around gap-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {list[0].round_label || (r ? `Ronde ${r}` : 'Ronde')}
                      </p>
                      {list.map((m) => (
                        <BracketMatch key={m.id} match={m} />
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        )
      })}
    </div>
  )
}
