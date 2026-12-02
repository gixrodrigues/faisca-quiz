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

export default function PlayerGame({ state, room }) {
  const { actions, messages, now } = room
  const prefs = usePrefs()
  const [error, setError] = useState('')

  const question = state.question
  const revealed = state.status === 'reveal'
  const counting = state.status === 'countdown'
  const answered = Boolean(state.myAnswer)
  const award = state.award
  const you = state.you ?? {}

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

  const answer = async (index) => {
    if (answered || counting || state.paused) return
    setError('')
    const result = await actions.answer(index)
    if (result?.ok === false) setError(result.error)
  }

  return (
    <div className="shell game__body" style={{ gridTemplateColumns: '1fr' }}>
      <div className="game__stage">
        <div className="game__bar" style={{ borderBottom: 'none', padding: '0 0 12px' }}>
          <div className="game__meta">
            <span className="avatar" aria-hidden="true">
              {you.avatar}
            </span>
            <strong>{you.name}</strong>
            <span>
              {formatScore(you.score ?? 0)} pts
              {you.streak > 1 && <span style={{ color: 'var(--amber)' }}> 🔥 {you.streak}</span>}
            </span>
          </div>

          <TimerRing
            ratio={counting ? 1 : timer.ratio}
            seconds={counting ? 0 : timer.seconds}
            paused={state.paused}
          />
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

        <AnswerGrid
          question={question}
          myAnswer={state.myAnswer}
          revealed={revealed}
          disabled={answered || counting || state.paused}
          onAnswer={answer}
        />

        {counting && <Countdown endsAt={state.countdownEndsAt} now={now} />}

        {state.paused && (
          <div className="countdown-overlay">
            <div className="countdown-overlay__num">❚❚</div>
            <p className="countdown-overlay__hint">O apresentador pausou a partida</p>
          </div>
        )}

        {answered && !revealed && !counting && (
          <p className="verdict__note center" style={{ marginTop: 14 }}>
            Resposta enviada. Esperando os outros…
          </p>
        )}

        {revealed && (
          <div className="verdict" style={{ marginTop: 16 }}>
            {award?.isCorrect ? (
              <>
                <div className="verdict__icon">🎉</div>
                <h3 className="verdict__title">Acertou!</h3>
                <div className="verdict__points">+{formatScore(award.points)} pontos</div>
                <p className="verdict__note">
                  {award.label}
                  {award.newStreak > 1 && ` · sequência de ${award.newStreak}`}
                </p>
              </>
            ) : award ? (
              <>
                <div className="verdict__icon">😅</div>
                <h3 className="verdict__title">Não foi dessa vez</h3>
                <div className="verdict__points">+0</div>
                <p className="verdict__note">
                  A resposta certa era a {award.answerIndex + 1}. A sequência de acertos parou
                  aqui.
                </p>
              </>
            ) : (
              <>
                <div className="verdict__icon">⏱️</div>
                <h3 className="verdict__title">O tempo acabou</h3>
                <p className="verdict__note">Dá para tentar melhor na próxima.</p>
              </>
            )}
          </div>
        )}

        {revealed && question?.explanation && (
          <div className="explanation">
            <strong>Por quê:</strong> {question.explanation}
          </div>
        )}

        {revealed && state.roundStats?.distribution && (
          <section className="panel panel--flat" style={{ marginBottom: 16 }}>
            <h3 className="panel__title">O que a sala respondeu</h3>
            <Distribution
              distribution={state.roundStats.distribution}
              highlight={state.roundStats.correctIndexes ?? []}
            />
          </section>
        )}

        {error && <p className="note note--danger">{error}</p>}

        <section className="panel panel--flat">
          <div className="row row--between" style={{ marginBottom: 12 }}>
            <h3 className="panel__title" style={{ margin: 0 }}>
              Placar ao vivo
            </h3>
            <span className="faint" style={{ fontSize: '0.85rem' }}>
              {state.playerCount} na sala
            </span>
          </div>
          <Leaderboard entries={state.leaderboard ?? []} meId={you.id} limit={5} />
        </section>

        <section className="panel panel--flat" style={{ marginTop: 14 }}>
          <Chat messages={messages} onSend={(text) => actions.chat(text)} />
          <div style={{ marginTop: 12 }}>
            <EmojiBar onReaction={(emoji) => actions.reaction(emoji)} />
          </div>
        </section>
      </div>
    </div>
  )
}
