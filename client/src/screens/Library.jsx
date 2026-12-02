import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TopBar from '../components/TopBar.jsx'
import QuizCard from '../components/QuizCard.jsx'
import { deleteQuizFromServer, fetchQuizzes } from '../lib/quizzes.js'
import { createRoom } from '../lib/roomClient.js'
import { deleteLocalQuiz, rememberHostRoom, saveLocalQuiz } from '../lib/storage.js'
import { sfx } from '../lib/sound.js'

export default function Library() {
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const [quizzes, setQuizzes] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Todas')
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const reload = () => {
    fetchQuizzes().then(setQuizzes)
  }

  useEffect(reload, [])

  const categories = useMemo(
    () => ['Todas', ...new Set(quizzes.map((quiz) => quiz.category).filter(Boolean))],
    [quizzes]
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return quizzes.filter((quiz) => {
      const matchCategory = category === 'Todas' || quiz.category === category
      const matchTerm =
        !term ||
        quiz.title.toLowerCase().includes(term) ||
        (quiz.description || '').toLowerCase().includes(term)
      return matchCategory && matchTerm
    })
  }, [quizzes, search, category])

  const openRoom = async (quiz) => {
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

  const remove = async (quiz) => {
    const confirmed = window.confirm(`Excluir o quiz “${quiz.title}”? Não dá para desfazer.`)
    if (!confirmed) return
    deleteLocalQuiz(quiz.id)
    try {
      await deleteQuizFromServer(quiz.id)
    } catch {
      /* o servidor pode estar offline; a cópia local já sumiu */
    }
    setMessage(`“${quiz.title}” foi excluído.`)
    reload()
  }

  const importJson = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      const incoming = Array.isArray(parsed) ? parsed : [parsed]
      incoming.forEach((quiz) => saveLocalQuiz({ ...quiz, source: 'custom' }))
      setMessage(`${incoming.length} quiz importado. Ele já está na sua biblioteca.`)
      reload()
    } catch {
      setError('Esse arquivo não é um JSON de quiz válido.')
    }
  }

  return (
    <>
      <TopBar />

      <main className="shell" style={{ paddingBottom: 80 }}>
        <div
          className="row row--between row--wrap"
          style={{ paddingTop: 'clamp(26px, 5vw, 48px)', marginBottom: 22 }}
        >
          <div>
            <span className="hero__kicker">Biblioteca</span>
            <h1 style={{ fontSize: 'clamp(2rem, 4.6vw, 3.2rem)', margin: 0 }}>
              {quizzes.length} quizzes prontos
            </h1>
          </div>

          <div className="row row--wrap">
            <input
              type="file"
              accept="application/json"
              ref={fileRef}
              onChange={importJson}
              style={{ display: 'none' }}
            />
            <button type="button" className="btn btn--quiet" onClick={() => fileRef.current?.click()}>
              Importar JSON
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => navigate('/criar')}
            >
              Criar quiz
            </button>
          </div>
        </div>

        <div className="row row--wrap" style={{ marginBottom: 24 }}>
          <input
            className="input grow"
            placeholder="Buscar por nome ou tema…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Buscar quiz"
            style={{ minWidth: 220 }}
          />
          <div className="row row--wrap">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={`btn ${category === item ? 'btn--primary' : 'btn--quiet'}`}
                onClick={() => setCategory(item)}
                style={{ padding: '8px 14px' }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="note note--danger">{error}</p>}
        {message && <p className="note">{message}</p>}

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__emoji">🔍</div>
            <p>Nenhum quiz com esse filtro. Tente outra busca ou escreva o seu.</p>
          </div>
        ) : (
          <div className="shelf">
            {filtered.map((quiz) => (
              <div key={quiz.id} style={{ position: 'relative' }}>
                <QuizCard
                  quiz={quiz}
                  onSelect={() => openRoom(quiz)}
                  footer={
                    busy === quiz.id ? (
                      <span className="player-row__meta">abrindo a sala…</span>
                    ) : quiz.source === 'custom' ? (
                      <div className="row" style={{ gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn--quiet"
                          style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                          onClick={(event) => {
                            event.stopPropagation()
                            navigate(`/criar/${quiz.id}`)
                          }}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn--quiet"
                          style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                          onClick={(event) => {
                            event.stopPropagation()
                            remove(quiz)
                          }}
                        >
                          Excluir
                        </button>
                      </div>
                    ) : (
                      <span className="player-row__meta">Abrir sala →</span>
                    )
                  }
                />
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  )
}
