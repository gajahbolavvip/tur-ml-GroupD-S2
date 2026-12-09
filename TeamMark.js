// Logo tim (atau inisial jika belum ada logo).
export default function TeamMark({ team, size = 40 }) {
  const box = { width: size, height: size }
  if (team?.logo_url) {
    return <img src={team.logo_url} alt={team.name || 'Logo tim'} style={box} className="s-mark" loading="lazy" />
  }
  const text = (team?.short_name || team?.name || '?').slice(0, 3).toUpperCase()
  return (
    <span style={{ ...box, fontSize: Math.max(10, Math.round(size * 0.32)) }} className="s-mark s-mark-fb">
      {text}
    </span>
  )
}
