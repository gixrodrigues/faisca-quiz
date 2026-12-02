import { formatScore } from '../lib/format.js'

const MEDALS = ['🥇', '🥈', '🥉']

export default function Podium({ entries = [] }) {
  const top = entries.slice(0, 3)
  if (!top.length) return null

  const [first, second, third] = [top[0], top[1], top[2]]

  return (
    <div className="podium">
      {second && (
        <div className="podium__col podium__col--2">
          <div className="podium__who">
            <span className="avatar avatar--lg">{second.avatar}</span>
            <span className="podium__name">{second.name}</span>
            <span className="podium__score">{formatScore(second.score)}</span>
          </div>
          <div className="podium__block podium__block--2">2</div>
        </div>
      )}

      {first && (
        <div className="podium__col podium__col--1">
          <div className="podium__who">
            <span className="avatar avatar--lg">{first.avatar}</span>
            <span className="podium__name">{first.name}</span>
            <span className="podium__score">{formatScore(first.score)}</span>
            <span aria-hidden="true">{MEDALS[0]}</span>
          </div>
          <div className="podium__block podium__block--1">1</div>
        </div>
      )}

      {third && (
        <div className="podium__col podium__col--3">
          <div className="podium__who">
            <span className="avatar avatar--lg">{third.avatar}</span>
            <span className="podium__name">{third.name}</span>
            <span className="podium__score">{formatScore(third.score)}</span>
            <span aria-hidden="true">{MEDALS[2]}</span>
          </div>
          <div className="podium__block podium__block--3">3</div>
        </div>
      )}
    </div>
  )
}
