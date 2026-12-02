import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createRoom } from '../lib/roomClient.js'
import { rememberHostRoom } from '../lib/storage.js'
import { sfx } from '../lib/sound.js'

export default function RoomPicker({ quizzes = [], onClose }) {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return quizzes
    return quizzes.filter(
      (quiz) =>
        quiz.title.toLowerCase().includes(term) ||
        (quiz.description || '').toLowerCase().includes(term) ||
        (quiz.category || '').toLowerCase().includes(term)
    )
  }, [quizzes, search])

  const start = async (quiz) => {
    setBusy(quiz.id)
    setError('')
    try {
      const result = await createRoom({ quizId: quiz.id })
      rememberHostRoom(result.code, quiz.id)
      sfx.join()
      navigate(`/sala/${result.code}`)
    } catch (err) {
      setError(err.message)
      setBusy('')
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Escolher quiz"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal" style={{ width: 'min(760px, 100%)' }}>
        <div className="row row--between" style={{ marginBottom: 16 }}>
          <h2 className="panel__title" style={{ margin: 0 }}>
            Escolha o quiz da sala
          </h2>
          <button type="button" className="btn btn--quiet" onClick={onClose}>
            Fechar
          </button>
        </div>

        <input
          className="input"
          placeholder="Buscar por nome ou tema…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Buscar quiz"
          style={{ marginBottom: 16 }}
        />

        {error && <p className="note note--danger">{error}</p>}

        <div style={{ maxHeight: '52vh', overflowY: 'auto', paddingRight: 4 }}>
          {filtered.length === 0 && (
            <p className="chat__empty">Nenhum quiz encontrado com esse termo.</p>
          )}
          <div className="stack stack--tight">
            {filtered.map((quiz) => (
              <button
                key={quiz.id}
                type="button"
                className="player-row"
                onClick={() => start(quiz)}
                disabled={Boolean(busy)}
                style={{ cursor: 'pointer', textAlign: 'left' }}
              >
                <span className="avatar" aria-hidden="true">
                  {quiz.emoji || '✨'}
                </span>
                <span className="player-row__name">{quiz.title}</span>
                <span className="player-row__meta">
                  {busy === quiz.id ? 'abrindo…' : `${quiz.questionCount ?? 0} perguntas`}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
