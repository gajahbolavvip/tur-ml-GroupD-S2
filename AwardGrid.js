import TeamMark from './TeamMark'
import { Empty } from './bits'

// Daftar pemain peraih MVP / Savage (sudah berurutan dari jumlah terbanyak).
export default function AwardGrid({ players, field, unit }) {
  if (!players.length) {
    return <Empty title={`Belum ada data ${unit}`} text="Data akan muncul setelah admin memasukkannya." />
  }
  return (
    <div className="s-awards">
      {players.map((p, i) => (
        <div key={p.id} className={`s-award ${i < 3 ? 'top' : ''}`}>
          <span className="s-award-num">{i + 1}</span>
          {p.photo_url ? (
            <img src={p.photo_url} alt={p.ign} className="s-award-photo" loading="lazy" />
          ) : (
            <span className="s-award-photo s-award-fb">{p.ign.slice(0, 1).toUpperCase()}</span>
          )}
          <div className="s-award-info">
            <b>{p.ign}</b>
            <span>
              <TeamMark team={p.teams} size={18} />
              {p.teams?.name}
            </span>
          </div>
          <div className="s-award-count">
            <b>{p[field]}</b>
            <span>{unit}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
