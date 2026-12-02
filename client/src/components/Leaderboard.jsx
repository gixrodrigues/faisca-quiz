import { formatScore } from '../lib/format.js'

export default function Leaderboard({ entries = [], meId, limit = 10, dense = false }) {
  const visible = entries.slice(0, limit)

  if (!visible.length) {
    return <p className="chat__empty">Ninguém pontuou ainda.</p>
  }

  return (
    <div className="leaderboard">
      {visible.map((entry) => (
        <div
          className={`rank-row ${entry.id === meId ? 'rank-row--me' : ''} rank-row--${entry.rank}`}
          key={entry.id}
        >
          <span className="rank-row__rank">{entry.rank}</span>
          <span className="avatar" aria-hidden="true">
            {entry.avatar}
          </span>
          <span className="rank-row__name">
            {entry.name}
            {entry.streak > 1 && !dense && (
              <span className="rank-row__streak"> 🔥 {entry.streak}</span>
            )}
          </span>
          <span className="rank-row__score">{formatScore(entry.score)}</span>
        </div>
      ))}
    </div>
  )
}
