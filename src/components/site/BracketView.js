import TeamMark from './TeamMark'
import { Badge } from './bits'

function groupRank(name = '') {
  const n = name.toLowerCase()
  if (n.includes('upper')) return 0
  if (n.includes('lower')) return 1
  if (n.includes('final') || n.includes('grand')) return 2
  return 3
}

function BracketMatch({ match }) {
  const done = match.status === 'finished'
  const started = match.status !== 'scheduled'

  const row = (team, score) => {
    const win = done && !!team && match.winner_id === team.id
    return (
      <div className={`s-bm-row ${win ? 'win' : ''} ${done && !win ? 'lose' : ''}`}>
        <span className="s-bm-team">
          <TeamMark team={team} size={24} />
          <span>{team?.name || 'TBD'}</span>
        </span>
        <b>{started ? score : '-'}</b>
      </div>
    )
  }

  return (
    <div className="s-bm">
      <div className="s-bm-head">
        <span>
          {match.match_number ? `M${match.match_number} · ` : ''}BO{match.best_of}
        </span>
        <Badge status={match.status} />
      </div>
      {row(match.team_a, match.score_a)}
      {row(match.team_b, match.score_b)}
    </div>
  )
}

// Bracket per grup (Upper Bracket, Lower Bracket, Grand Final), kolom per ronde.
export default function BracketView({ matches }) {
  const groups = {}
  matches.forEach((m) => {
    const name = m.bracket_group || 'Playoff'
    ;(groups[name] ||= []).push(m)
  })
  const names = Object.keys(groups).sort((a, b) => groupRank(a) - groupRank(b) || a.localeCompare(b))

  return (
    <div>
      {names.map((name) => {
        const rounds = {}
        groups[name].forEach((m) => {
          const r = m.round_number ?? 0
          ;(rounds[r] ||= []).push(m)
        })
        const keys = Object.keys(rounds).map(Number).sort((a, b) => a - b)

        return (
          <section key={name} className="s-bsec">
            <h2 className="s-btitle">{name}</h2>
            <div className="s-rounds">
              {keys.map((r) => {
                const list = [...rounds[r]].sort((a, b) => (a.match_number ?? 0) - (b.match_number ?? 0))
                return (
                  <div key={r} className="s-round">
                    <p className="s-round-label">{list[0].round_label || (r ? `Ronde ${r}` : 'Ronde')}</p>
                    <div className="s-round-body">
                      {list.map((m) => (
                        <BracketMatch key={m.id} match={m} />
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
