import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Chat from './Chat.jsx'
import EmojiBar from './EmojiBar.jsx'
import CodeBadge from './CodeBadge.jsx'
import { formatTime, pluralize } from '../lib/format.js'
import { forgetHostRoom } from '../lib/storage.js'

export default function HostLobby({ state, room }) {
  const { actions, messages } = room
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)

  const copyLink = async () => {
    const link = `${window.location.origin}/entrar?code=${state.code}`
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      setError('Não consegui copiar automaticamente. O código é ' + state.code)
    }
  }

  const start = async () => {
    setBusy(true)
    setError('')
    const result = await actions.start()
    if (!result?.ok) {
      setError(result?.error || 'Não foi possível começar.')
      setBusy(false)
    }
  }

  const closeRoom = async () => {
    const confirmed = window.confirm('Encerrar a sala? Quem estiver dentro será desconectado.')
    if (!confirmed) return
    await actions.end()
    forgetHostRoom(state.code)
    navigate('/')
  }

  const setSetting = async (patch) => {
    const result = await actions.setSettings(patch)
    if (!result?.ok) setError(result?.error || 'Não foi possível mudar isso.')
  }

  const settings = state.settings

  return (
    <main className="shell lobby">
      <div className="stack stack--loose">
        <section className="panel">
          <div className="row row--between row--wrap" style={{ gap: 18 }}>
            <div>
              <CodeBadge code={state.code} hint="Quem digitar este código entra na partida" />
              <div className="row" style={{ marginTop: 14, gap: 8 }}>
                <button type="button" className="btn btn--quiet" onClick={copyLink}>
                  {copied ? 'Link copiado ✓' : 'Copiar link de entrada'}
                </button>
              </div>
            </div>

            <div className="row" style={{ gap: 12 }}>
              <div className="avatar avatar--lg" aria-hidden="true">
                {state.quiz.emoji}
              </div>
              <div>
                <h1 style={{ fontSize: 'clamp(1.4rem, 2.6vw, 2rem)', margin: 0 }}>
                  {state.quiz.title}
                </h1>
                <p className="muted" style={{ margin: 0 }}>
                  {pluralize(state.quiz.questionCount, 'pergunta', 'perguntas')} · cerca de{' '}
                  {formatTime(state.quiz.totalSeconds * 1000)}
                </p>
              </div>
            </div>
          </div>

          {error && <p className="note note--danger" style={{ marginTop: 16 }}>{error}</p>}
        </section>

        <section className="panel">
          <div className="row row--between row--wrap" style={{ marginBottom: 16 }}>
            <div>
              <h2 className="panel__title">Quem está na sala</h2>
              <p className="panel__hint">
                {state.playerCount === 0
                  ? 'Ninguém entrou ainda. Compartilhe o código.'
                  : pluralize(state.playerCount, 'pessoa conectada', 'pessoas conectadas')}
              </p>
            </div>
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={start}
              disabled={busy || state.playerCount === 0}
            >
              {busy ? 'Começando…' : 'Começar a partida'}
            </button>
          </div>

          {state.playerCount === 0 ? (
            <div className="empty-state" style={{ padding: '28px 10px' }}>
              <div className="empty-state__emoji">📱</div>
              <p>
                Abra o Mapara no celular, entre em <strong>Entrar com código</strong> e digite{' '}
                <strong>{state.code}</strong>.
              </p>
            </div>
          ) : (
            <div className="player-list">
              {state.players.map((player) => (
                <div
                  className={`player-row ${player.connected ? '' : 'player-row--away'}`}
                  key={player.id}
                >
                  <span className="avatar" aria-hidden="true">
                    {player.avatar}
                  </span>
                  <span className="player-row__name">{player.name}</span>
                  {!player.connected && <span className="tag">desconectado</span>}
                  <button
                    type="button"
                    className="btn btn--quiet"
                    style={{ padding: '4px 10px', fontSize: '0.82rem' }}
                    onClick={() => actions.kick(player.id)}
                    aria-label={`Remover ${player.name}`}
                  >
                    Remover
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel panel--flat">
          <h2 className="panel__title">Regras da partida</h2>
          <p className="panel__hint">Você pode mudar isso até o momento de começar.</p>

          <div className="stack">
            <div className="field">
              <label className="field__label" htmlFor="tempo">
                Tempo por pergunta: {settings.questionTime}s
              </label>
              <input
                id="tempo"
                type="range"
                min="10"
                max="60"
                step="5"
                value={settings.questionTime}
                onChange={(event) => setSetting({ questionTime: Number(event.target.value) })}
                style={{ width: '100%' }}
              />
            </div>

            <label className="check">
              <input
                type="checkbox"
                checked={settings.autoAdvance}
                onChange={(event) => setSetting({ autoAdvance: event.target.checked })}
              />
              Passar para a próxima pergunta sozinho
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={settings.countdown}
                onChange={(event) => setSetting({ countdown: event.target.checked })}
              />
              Contagem regressiva de 3 segundos antes de cada pergunta
            </label>
          </div>
        </section>

        <section className="panel panel--flat">
          <h2 className="panel__title">Conversa da sala</h2>
          <p className="panel__hint">Todo mundo vê o que você escrever.</p>
          <Chat messages={messages} onSend={(text) => actions.chat(text)} />
          <div style={{ marginTop: 12 }}>
            <EmojiBar onReaction={(emoji) => actions.reaction(emoji)} />
          </div>
        </section>

        <button type="button" className="btn btn--danger" onClick={closeRoom}>
          Encerrar a sala
        </button>
      </div>

      <aside className="stack">
        <section className="panel panel--flat">
          <h2 className="panel__title">Como pontuar</h2>
          <p className="panel__hint" style={{ marginBottom: 12 }}>
            Resposta certa vale de 300 a 1000 pontos, dependendo da velocidade. A cada acerto
            seguido, o ganho sobe 15% — até 2,5 vezes.
          </p>
          <div className="stack stack--tight">
            <div className="stat">
              <div className="stat__value">300–1000</div>
              <div className="stat__label">pontos base</div>
            </div>
            <div className="stat">
              <div className="stat__value">×2,5</div>
              <div className="stat__label">limite da sequência</div>
            </div>
          </div>
        </section>
      </aside>
    </main>
  )
}
