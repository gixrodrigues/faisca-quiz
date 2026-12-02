import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Chat from './Chat.jsx'
import EmojiBar from './EmojiBar.jsx'
import CodeBadge from './CodeBadge.jsx'
import { getPlayerName } from '../lib/storage.js'

const AVATARS = [
  '🦊', '🐼', '🦉', '🐙', '🦖', '🐝', '🐳', '🦄', '🐨', '🐯',
  '🐸', '🦁', '🐵', '🐷', '🦋', '🐢', '🦔', '🍕', '🌮', '🍩',
  '🎸', '🚀', '⚡', '🎯', '🏆', '🎪', '🌈', '🎨', '🎲', '🧠'
]

export default function PlayerLobby({ state, room }) {
  const { actions, messages } = room
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const you = state.you ?? {}
  const avatar = you.avatar ?? '🦊'

  const pickAvatar = async (next) => {
    const result = await actions.setAvatar(next)
    if (result?.ok === false) setError(result.error)
  }

  const leave = async () => {
    await actions.leave()
    navigate('/')
  }

  return (
    <main className="shell" style={{ maxWidth: 720, paddingBottom: 60 }}>
      <div className="stack stack--loose" style={{ paddingTop: 'clamp(20px, 5vw, 44px)' }}>
        <section className="panel center">
          <CodeBadge code={state.code} hint="Você já está dentro. Aguarde o apresentador." />
          <div className="avatar avatar--lg" style={{ margin: '18px auto 10px' }} aria-hidden="true">
            {avatar}
          </div>
          <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', margin: 0 }}>
            {you.name ?? getPlayerName()}
          </h1>
          <p className="muted" style={{ margin: '4px 0 0' }}>
            {state.quiz.emoji} {state.quiz.title}
          </p>

          <div className="note" style={{ marginTop: 20, textAlign: 'left' }}>
            A partida começa quando o apresentador apertar o botão. Fique com esta tela aberta —
            a próxima pergunta aparece aqui na hora.
          </div>

          {error && <p className="note note--danger" style={{ marginTop: 12 }}>{error}</p>}
        </section>

        <section className="panel panel--flat">
          <h2 className="panel__title">Escolha seu avatar</h2>
          <p className="panel__hint">Ele aparece no placar e no pódio final.</p>
          <div className="emoji-bar">
            {AVATARS.map((item) => (
              <button
                key={item}
                type="button"
                className="emoji-bar__btn"
                onClick={() => pickAvatar(item)}
                aria-label={`Usar avatar ${item}`}
                aria-pressed={avatar === item}
                style={
                  avatar === item
                    ? { background: 'var(--spark)', borderColor: 'var(--spark)' }
                    : undefined
                }
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <section className="panel panel--flat">
          <h2 className="panel__title">Conversa da sala</h2>
          <Chat messages={messages} onSend={(text) => actions.chat(text)} />
          <div style={{ marginTop: 12 }}>
            <EmojiBar onReaction={(emoji) => actions.reaction(emoji)} />
          </div>
        </section>

        <button type="button" className="btn btn--danger" onClick={leave}>
          Sair da sala
        </button>
      </div>
    </main>
  )
}
