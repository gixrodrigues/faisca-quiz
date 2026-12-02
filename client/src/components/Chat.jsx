import { useEffect, useRef, useState } from 'react'
import { formatClock } from '../lib/format.js'

export default function Chat({ messages = [], onSend, disabled = false }) {
  const [text, setText] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' })
  }, [messages.length])

  const submit = (event) => {
    event.preventDefault()
    const clean = text.trim()
    if (!clean) return
    onSend?.(clean)
    setText('')
  }

  return (
    <div>
      <div className="chat" aria-live="polite">
        {messages.length === 0 && (
          <p className="chat__empty">O papo começa aqui. Manda a primeira mensagem.</p>
        )}
        {messages.map((message) => (
          <p className="chat__msg" key={message.id}>
            <span className="chat__from">{message.from}</span>{' '}
            <span className="faint">{formatClock(message.ts)}</span> — {message.text}
          </p>
        ))}
        <div ref={endRef} />
      </div>

      <form className="row" onSubmit={submit}>
        <input
          className="input grow"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={disabled ? 'Chat disponível no lobby' : 'Escreva algo…'}
          maxLength={240}
          disabled={disabled}
          aria-label="Mensagem para a sala"
        />
        <button type="submit" className="btn btn--quiet" disabled={disabled || !text.trim()}>
          Enviar
        </button>
      </form>
    </div>
  )
}
