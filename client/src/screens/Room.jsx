import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useRoom } from '../hooks/useRoom.js'
import { usePrefs } from '../lib/prefs.jsx'
import { sfx, setMuted, unlockAudio } from '../lib/sound.js'
import { celebrate } from '../lib/confetti.js'
import HostLobby from '../components/HostLobby.jsx'
import HostGame from '../components/HostGame.jsx'
import PlayerLobby from '../components/PlayerLobby.jsx'
import PlayerGame from '../components/PlayerGame.jsx'
import FinalBoard from '../components/FinalBoard.jsx'

function Loading({ message }) {
  return (
    <main className="center-screen">
      <div className="stack" style={{ alignItems: 'center' }}>
        <span className="spinner" />
        <p className="muted" style={{ margin: 0 }}>
          {message}
        </p>
      </div>
    </main>
  )
}

export default function Room({ role }) {
  const { code } = useParams()
  const navigate = useNavigate()
  const prefs = usePrefs()
  const { state, status, error, messages, reactions, now, actions } = useRoom(code, role)
  const lastKey = useRef('')

  useEffect(() => {
    setMuted(!prefs.sound)
  }, [prefs.sound])

  // Som e confete nas viradas de estado.
  useEffect(() => {
    if (!state) return
    const key = `${state.status}:${state.questionIndex}`
    if (key === lastKey.current) return
    lastKey.current = key

    if (state.status === 'final') {
      if (prefs.sound) sfx.fanfare()
      celebrate()
      return
    }
    if (!prefs.sound) return

    if (state.status === 'reveal') {
      sfx.reveal()
      if (state.award?.isCorrect) {
        sfx.correct()
        if (state.award.newStreak > 1) sfx.streak(state.award.newStreak)
      } else if (state.award) {
        sfx.wrong()
      }
    }
  }, [state, prefs.sound])

  // Contagem 3-2-1 antes de cada pergunta.
  useEffect(() => {
    if (state?.status !== 'countdown' || !prefs.sound) return undefined
    const timers = [
      setTimeout(() => sfx.countdown(3), 0),
      setTimeout(() => sfx.countdown(2), 1000),
      setTimeout(() => sfx.countdown(1), 2000)
    ]
    return () => timers.forEach(clearTimeout)
  }, [state?.status, state?.questionIndex, prefs.sound])

  // O primeiro clique libera o áudio do navegador.
  useEffect(() => {
    const unlock = () => unlockAudio()
    window.addEventListener('pointerdown', unlock, { once: true })
    return () => window.removeEventListener('pointerdown', unlock)
  }, [])

  if (status === 'connecting') {
    return <Loading message="Conectando na sala…" />
  }

  if (status === 'error' || status === 'kicked' || status === 'closed') {
    return (
      <main className="center-screen">
        <div className="stack" style={{ alignItems: 'center', maxWidth: 440 }}>
          <div className="empty-state__emoji">{status === 'kicked' ? '🚪' : '🔌'}</div>
          <h1 style={{ fontSize: 'clamp(1.7rem, 4vw, 2.4rem)' }}>
            {status === 'kicked' ? 'Você saiu da sala' : 'Não deu para entrar'}
          </h1>
          <p className="muted">{error || 'Algo saiu errado ao falar com o servidor.'}</p>
          <div className="row row--wrap" style={{ justifyContent: 'center' }}>
            <Link to="/" className="btn btn--primary">
              Voltar ao início
            </Link>
            <Link to="/entrar" className="btn btn--ghost">
              Tentar outro código
            </Link>
          </div>
        </div>
      </main>
    )
  }

  if (!state) return <Loading message="Carregando a sala…" />

  const body =
    state.status === 'final' ? (
      <FinalBoard state={state} role={role} />
    ) : state.status === 'lobby' ? (
      role === 'host' ? (
        <HostLobby state={state} room={{ actions, messages }} />
      ) : (
        <PlayerLobby state={state} room={{ actions, messages }} />
      )
    ) : role === 'host' ? (
      <HostGame state={state} room={{ actions, messages, now }} />
    ) : (
      <PlayerGame state={state} room={{ actions, messages, now }} />
    )

  return (
    <div className="game">
      <header className="game__bar">
        <div className="shell row row--between">
          <div className="game__meta">
            <Link to="/" className="brand" style={{ fontSize: '1.05rem' }}>
              <span className="brand__bolt" aria-hidden="true">
                ⚡
              </span>
              Faísca
            </Link>
            <span className="tag">Sala {state.code}</span>
            {role === 'host' && <span className="tag tag--mine">Apresentador</span>}
          </div>

          <div className="game__meta">
            <span className="tag">
              {state.quiz.emoji} {state.quiz.title}
            </span>
          </div>
        </div>
      </header>

      {body}

      {reactions.map((reaction) => (
        <span
          key={reaction.id}
          className="reaction-float"
          style={{ left: `${reaction.left}%`, bottom: `${reaction.bottom}%` }}
          aria-hidden="true"
        >
          {reaction.emoji}
        </span>
      ))}
    </div>
  )
}
