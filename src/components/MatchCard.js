import { TeamLogo, StatusBadge } from './ui'
import { formatDateTime } from '@/lib/format'

export default function MatchCard({ match }) {
  const a = match.team_a
  const b = match.team_b
  const done = match.status === 'finished'
  const started = match.status !== 'scheduled'

  const side = (team, score, isWinner) => (
    <div className={`flex items-center justify-between gap-3 ${done && !isWinner ? 'opacity-60' : ''}`}>
      <div className="flex min-w-0 items-center gap-3">
        <TeamLogo team={team} size={36} />
        <span className={`truncate font-semibold ${isWinner ? 'text-brand' : 'text-white'}`}>
          {team?.name || 'TBD'}
        </span>
      </div>
      <span className="text-xl font-extrabold tabular-nums text-white">{started ? score : '-'}</span>
    </div>
  )

  return (
    <div className="card p-4">
      <div className="mb-3 flex items-center justify-between gap-2 text-xs text-slate-400">
        <span className="truncate">
          {match.stage === 'playoff' ? 'Playoff' : 'Liga'}
          {match.round_label ? ` · ${match.round_label}` : ''} · BO{match.best_of}
        </span>
        <StatusBadge status={match.status} />
      </div>
      <div className="space-y-2">
        {side(a, match.score_a, done && match.winner_id === a?.id)}
        {side(b, match.score_b, done && match.winner_id === b?.id)}
      </div>
      <p className="mt-3 border-t border-ink-600/50 pt-2 text-xs text-slate-500">
        {formatDateTime(match.scheduled_at)}
      </p>
    </div>
  )
}
