import { useNavigate } from 'react-router-dom'
import Podium from './Podium.jsx'
import Leaderboard from './Leaderboard.jsx'
import { formatScore, formatPercent, formatTime } from '../lib/format.js'
import { createRoom } from '../lib/roomClient.js'
import { rememberHostRoom } from '../lib/storage.js'

export default function FinalBoard({ state, role }) {
  const navigate = useNavigate()
  const summary = state.summary ?? {}
  const leaderboard = state.leaderboard ?? []
  const me = state.you ?? {}

  const playAgain = async () => {
    const result = await createRoom({ quizId: state.quiz.id })
    rememberHostRoom(result.code, state.quiz.id)
    navigate(`/sala/${result.code}`)
  }

  return (
    <main className="shell" style={{ paddingBottom: 70 }}>
      <div className="center" style={{ paddingTop: 'clamp(20px, 4vw, 40px)' }}>
        <span className="hero__kicker">Fim de partida</span>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.4rem)' }}>
          {state.quiz.emoji} {state.quiz.title}
        </h1>
        {me.id && (
          <p className="muted">
            Você terminou com <strong>{formatScore(me.score)}</strong> pontos
            {me.bestStreak > 1 && ` e uma sequência de ${me.bestStreak}`}.
          </p>
        )}
      </div>

      <Podium entries={leaderboard} />

      <div className="hud__stats" style={{ maxWidth: 640, margin: '0 auto 26px' }}>
        <div className="stat">
          <div className="stat__value">{formatPercent(summary.accuracy ?? 0)}</div>
          <div className="stat__label">acerto da sala</div>
        </div>
        <div className="stat">
          <div className="stat__value">
            {summary.averageTimeMs ? formatTime(summary.averageTimeMs) : '—'}
          </div>
          <div className="stat__label">tempo médio</div>
        </div>
        <div className="stat">
          <div className="stat__value">{summary.bestStreak ?? 0}</div>
          <div className="stat__label">maior sequência</div>
        </div>
      </div>

      <section className="panel panel--flat" style={{ maxWidth: 640, margin: '0 auto 26px' }}>
        <h2 className="panel__title">Classificação final</h2>
        <Leaderboard entries={leaderboard} meId={me.id} limit={50} />
      </section>

      <div className="row row--wrap" style={{ justifyContent: 'center', gap: 10 }}>
        {role === 'host' && (
          <button type="button" className="btn btn--primary btn--lg" onClick={playAgain}>
            Jogar de novo
          </button>
        )}
        <button type="button" className="btn btn--ghost btn--lg" onClick={() => navigate('/')}>
          Voltar ao início
        </button>
      </div>
    </main>
  )
}
