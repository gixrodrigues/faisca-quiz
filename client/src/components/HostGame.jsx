import { useState } from 'react'
import AnswerGrid from './AnswerGrid.jsx'
import Countdown from './Countdown.jsx'
import Distribution from './Distribution.jsx'
import Leaderboard from './Leaderboard.jsx'
import TimerRing from './TimerRing.jsx'
import Chat from './Chat.jsx'
import EmojiBar from './EmojiBar.jsx'
import { useCountdown, useCountdownBeep } from '../hooks/useCountdown.js'
import { formatScore } from '../lib/format.js'
import { usePrefs } from '../lib/prefs.jsx'
import { sfx } from '../lib/sound.js'

export default function HostGame({ state, room }) {
  const { actions, messages, now } = room
  const prefs = usePrefs()
  const [error, setError] = useState('')

  const question = state.question
  const revealed = state.status === 'reveal'
  const counting = state.status === 'countdown'

  const timer = useCountdown({
    endsAt: question?.endsAt,
    durationMs: question?.durationMs,
    paused: state.paused,
    now
  })

  useCountdownBeep({
    seconds: timer.seconds,
    enabled: prefs.sound && !counting && !revealed,
    beep: sfx.tick
  })

  const run = async (fn) => {
    setError('')
    const result = await fn()
    if (result && result.ok === false) setError(result.error)
  }

  const primaryLabel = counting
    ? 'Começar agora'
    : revealed
      ? 'Próxima pergunta'
      : 'Encerrar e mostrar gabarito'

  const primaryAction = counting
    ? () => run(actions.reveal)
    : revealed
      ? () => run(actions.next)
      : () => run(actions.reveal)

  const isLast = question && question.index + 1 >= question.total

  return (
    <div className="shell game__body">
      <div className="game__stage">
        <div className="game__bar" style={{ borderBottom: 'none', padding: '0 0 12px' }}>
          <div className="game__meta">
            <strong>
              {state.quiz.emoji} {state.quiz.title}
            </strong>
            <span>
              {counting || revealed
                ? `Pergunta ${question?.index + 1} de ${question?.total}`
                : `Pergunta ${question?.index + 1} de ${question?.total}`}
            </span>
          </div>

          <div className="row">
            <TimerRing
              ratio={counting ? 1 : timer.ratio}
              seconds={counting ? 0 : timer.seconds}
              paused={state.paused}
            />
          </div>
        </div>

        <div className="progress-dots">
          {Array.from({ length: question?.total ?? 0 }, (_, index) => (
            <span
              key={index}
              className={`progress-dot ${
                index < (question?.index ?? 0)
                  ? 'progress-dot--done'
                  : index === question?.index
                    ? 'progress-dot--current'
                    : ''
              }`}
            />
          ))}
        </div>

        <div className="question">
          {question?.emoji && <div className="question__emoji">{question.emoji}</div>}
          <h2 className="question__text">{question?.text}</h2>
        </div>

        <AnswerGrid question={question} revealed={revealed} disabled />

        {counting && <Countdown endsAt={state.countdownEndsAt} now={now} />}

        {state.paused && (
          <div className="countdown-overlay">
            <div className="countdown-overlay__num">❚❚</div>
            <p className="countdown-overlay__hint">Partida pausada</p>
          </div>
        )}

        {revealed && question?.explanation && (
          <div className="explanation" style={{ marginTop: 16 }}>
            <strong>Por quê:</strong> {question.explanation}
          </div>
        )}

        {error && <p className="note note--danger" style={{ marginTop: 16 }}>{error}</p>}

        <div className="row row--wrap" style={{ marginTop: 20, gap: 10 }}>
          <button type="button" className="btn btn--primary btn--lg" onClick={primaryAction}>
            {primaryLabel}
          </button>

          {!counting && !revealed && (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => run(state.paused ? actions.resume : actions.pause)}
            >
              {state.paused ? 'Continuar' : 'Pausar'}
            </button>
          )}

          {revealed && isLast && (
            <span className="faint" style={{ alignSelf: 'center' }}>
              Esta é a última pergunta.
            </span>
          )}
        </div>
      </div>

      <aside className="hud">
        <section className="panel panel--flat">
          <div className="hud__stats">
            <div className="stat">
              <div className="stat__value">{state.answeredCount}</div>
              <div className="stat__label">responderam</div>
            </div>
            <div className="stat">
              <div className="stat__value">{state.playerCount}</div>
              <div className="stat__label">jogadores</div>
            </div>
            <div className="stat">
              <div className="stat__value">
                {formatScore(state.leaderboard?.[0]?.score ?? 0)}
              </div>
              <div className="stat__label">lider</div>
            </div>
          </div>
        </section>

        <section className="panel panel--flat">
          <h3 className="panel__title">Respostas</h3>
          <p className="panel__hint">
            {revealed ? 'Onde cada pessoa clicou.' : 'Distribuição em tempo real.'}
          </p>
          <Distribution
            distribution={
              revealed
                ? (state.roundStats?.distribution ?? [])
                : (state.liveDistribution ?? [])
            }
            highlight={revealed ? (state.roundStats?.correctIndexes ?? []) : []}
          />
        </section>

        <section className="panel panel--flat">
          <h3 className="panel__title">Placar</h3>
          <Leaderboard entries={state.leaderboard ?? []} limit={8} />
        </section>

        <section className="panel panel--flat">
          <h3 className="panel__title">Conversa</h3>
          <Chat messages={messages} onSend={(text) => actions.chat(text)} />
          <div style={{ marginTop: 12 }}>
            <EmojiBar onReaction={(emoji) => actions.reaction(emoji)} />
          </div>
        </section>
      </aside>
    </div>
  )
}
