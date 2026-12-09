import TeamMark from './TeamMark'
import { Badge } from './bits'
import { formatDateTime, formatTime } from '@/lib/format'

// Kartu pertandingan: logo tim, skor, jadwal, status.
export default function MatchTile({ match, showDate = false }) {
  const a = match.team_a
  const b = match.team_b
  const done = match.status === 'finished'
  const started = match.status !== 'scheduled'
  const winA = done && !!a && match.winner_id === a.id
  const winB = done && !!b && match.winner_id === b.id

  const side = (team, win) => (
    <div className={`s-side ${done && !win ? 'dim' : ''}`}>
      <TeamMark team={team} size={52} />
      <span className="s-side-name">{team?.name || 'TBD'}</span>
    </div>
  )

  return (
    <div className="s-match">
      <div className="s-match-meta">
        <span>
          {match.stage === 'playoff' ? 'Playoff' : 'Liga'}
          {match.round_label ? ` · ${match.round_label}` : ''}
        </span>
        <span>BO{match.best_of}</span>
      </div>
      <div className="s-match-body">
        {side(a, winA)}
        <div className="s-score">
          <span className={winA ? 'w' : ''}>{started ? match.score_a : '-'}</span>
          <i>:</i>
          <span className={winB ? 'w' : ''}>{started ? match.score_b : '-'}</span>
        </div>
        {side(b, winB)}
      </div>
      <div className="s-time">
        <span>{showDate ? formatDateTime(match.scheduled_at) : formatTime(match.scheduled_at)}</span>
        <Badge status={match.status} />
      </div>
    </div>
  )
}
