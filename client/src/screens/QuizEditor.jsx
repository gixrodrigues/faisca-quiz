import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import TopBar from '../components/TopBar.jsx'
import { fetchQuizzes, saveQuizToServer } from '../lib/quizzes.js'
import { getLocalQuizzes, rememberHostRoom, saveLocalQuiz } from '../lib/storage.js'
import { createRoom } from '../lib/roomClient.js'
import { sfx } from '../lib/sound.js'

const EMOJI_CHOICES = ['✨', '🗺️', '🧪', '⚽', '💾', '🎬', '🎭', '📚', '🌎', '🍕', '🎲', '🧠']

function blankQuestion() {
  return {
    id: `q-${Math.random().toString(36).slice(2, 9)}`,
    text: '',
    emoji: '',
    time: 25,
    explanation: '',
    answers: [{ text: '' }, { text: '' }, { text: '' }, { text: '' }],
    correct: 0
  }
}

function blankQuiz() {
  return {
    id: null,
    title: '',
    description: '',
    emoji: '✨',
    category: 'Geral',
    questions: [blankQuestion()]
  }
}

export default function QuizEditor() {
  const navigate = useNavigate()
  const { quizId } = useParams()
  const fileRef = useRef(null)
  const [quiz, setQuiz] = useState(blankQuiz)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loaded, setLoaded] = useState(!quizId)

  useEffect(() => {
    if (!quizId) return
    const findQuiz = async () => {
      const local = getLocalQuizzes().find((item) => item.id === quizId)
      if (local) {
        setQuiz({ ...blankQuiz(), ...local })
        setLoaded(true)
        return
      }
      const all = await fetchQuizzes()
      const found = all.find((item) => item.id === quizId)
      if (found) {
        setQuiz({ ...blankQuiz(), ...found })
        setLoaded(true)
      } else {
        setError('Quiz não encontrado.')
        setLoaded(true)
      }
    }
    findQuiz()
  }, [quizId])

  const updateQuiz = (patch) => setQuiz((prev) => ({ ...prev, ...patch }))

  const updateQuestion = (index, patch) =>
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.map((question, i) =>
        i === index ? { ...question, ...patch } : question
      )
    }))

  const updateAnswer = (qIndex, aIndex, text) =>
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.map((question, i) =>
        i === qIndex
          ? {
              ...question,
              answers: question.answers.map((answer, j) => (j === aIndex ? { text } : answer))
            }
          : question
      )
    }))

  const addAnswer = (qIndex) =>
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.map((question, i) =>
        i === qIndex && question.answers.length < 6
          ? { ...question, answers: [...question.answers, { text: '' }] }
          : question
      )
    }))

  const removeAnswer = (qIndex, aIndex) =>
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.map((question, i) => {
        if (i !== qIndex) return question
        const answers = question.answers.filter((_, j) => j !== aIndex)
        const correct = question.correct === aIndex ? 0 : Math.min(question.correct, answers.length - 1)
        return { ...question, answers, correct }
      })
    }))

  const addQuestion = () =>
    setQuiz((prev) => ({ ...prev, questions: [...prev.questions, blankQuestion()] }))

  const removeQuestion = (index) =>
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index)
    }))

  const moveQuestion = (index, delta) =>
    setQuiz((prev) => {
      const target = index + delta
      if (target < 0 || target >= prev.questions.length) return prev
      const questions = [...prev.questions]
      const [moved] = questions.splice(index, 1)
      questions.splice(target, 0, moved)
      return { ...prev, questions }
    })

  const problems = useMemo(() => {
    const list = []
    if (!quiz.title.trim()) list.push('O quiz precisa de um título.')
    quiz.questions.forEach((question, index) => {
      if (!question.text.trim()) list.push(`A pergunta ${index + 1} está sem texto.`)
      const filled = question.answers.filter((answer) => answer.text.trim())
      if (filled.length < 2) list.push(`A pergunta ${index + 1} precisa de pelo menos duas alternativas.`)
      if (question.correct >= question.answers.length) {
        list.push(`A pergunta ${index + 1} precisa de uma alternativa correta marcada.`)
      }
    })
    if (!quiz.questions.length) list.push('Adicione pelo menos uma pergunta.')
    return list
  }, [quiz])

  const persist = async () => {
    if (problems.length) {
      setError(problems[0])
      return null
    }
    setError('')
    const payload = {
      ...quiz,
      id: quiz.id || `meu-${Date.now().toString(36)}`,
      source: 'custom'
    }
    saveLocalQuiz(payload)
    setQuiz(payload)
    try {
      await saveQuizToServer(payload)
      setStatus('Salvo neste navegador e no servidor.')
    } catch {
      setStatus('Salvo neste navegador. O servidor não respondeu — ele salva assim que voltar.')
    }
    return payload
  }

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(quiz, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${(quiz.title || 'quiz').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const importJson = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      const incoming = Array.isArray(parsed) ? parsed[0] : parsed
      setQuiz({
        ...blankQuiz(),
        ...incoming,
        id: null,
        questions: (incoming.questions || []).map((question) => ({
          ...blankQuestion(),
          ...question,
          answers: (question.answers || []).map((answer) =>
            typeof answer === 'string' ? { text: answer } : answer
          )
        }))
      })
      setStatus('Arquivo importado. Revise e salve.')
    } catch {
      setError('Esse arquivo não é um JSON de quiz válido.')
    }
  }

  const startRoom = async () => {
    const payload = await persist()
    if (!payload) return
    setBusy(true)
    try {
      const result = await createRoom({ quiz: payload })
      rememberHostRoom(result.code, payload.id)
      sfx.join()
      navigate(`/sala/${result.code}`)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  if (!loaded) {
    return (
      <>
        <TopBar />
        <main className="center-screen">
          <div className="row" style={{ justifyContent: 'center' }}>
            <span className="spinner" />
            <span className="muted">Carregando o quiz…</span>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <TopBar />

      <main className="shell" style={{ paddingBottom: 80 }}>
        <div className="row row--between row--wrap" style={{ paddingTop: 'clamp(20px, 4vw, 40px)', marginBottom: 20 }}>
          <div>
            <span className="hero__kicker">Editor</span>
            <h1 style={{ fontSize: 'clamp(1.9rem, 4.4vw, 2.9rem)', margin: 0 }}>
              {quiz.id ? 'Editar quiz' : 'Escrever um quiz'}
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
              Importar
            </button>
            <button type="button" className="btn btn--quiet" onClick={exportJson}>
              Exportar JSON
            </button>
            <button type="button" className="btn btn--quiet" onClick={persist}>
              Salvar
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={startRoom}
              disabled={busy}
            >
              {busy ? 'Abrindo…' : 'Abrir sala com este quiz'}
            </button>
          </div>
        </div>

        {status && <p className="note">{status}</p>}
        {error && <p className="note note--danger">{error}</p>}

        <div className="editor">
          <div className="stack">
            {quiz.questions.map((question, qIndex) => (
              <section className="paper" key={question.id}>
                <div className="stack">
                  <div className="question-card__head">
                    <span className="question-card__n">Pergunta {qIndex + 1}</span>
                    <div className="row" style={{ gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn--quiet"
                        style={{ padding: '5px 10px' }}
                        onClick={() => moveQuestion(qIndex, -1)}
                        disabled={qIndex === 0}
                        aria-label="Mover para cima"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="btn btn--quiet"
                        style={{ padding: '5px 10px' }}
                        onClick={() => moveQuestion(qIndex, 1)}
                        disabled={qIndex === quiz.questions.length - 1}
                        aria-label="Mover para baixo"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="btn btn--quiet"
                        style={{ padding: '5px 10px' }}
                        onClick={() => removeQuestion(qIndex)}
                        aria-label="Excluir pergunta"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>

                  <div className="row" style={{ gap: 10, alignItems: 'flex-end' }}>
                    <div className="field" style={{ width: 90 }}>
                      <label className="field__label">Emoji</label>
                      <input
                        className="input"
                        value={question.emoji}
                        maxLength={4}
                        onChange={(event) => updateQuestion(qIndex, { emoji: event.target.value })}
                        aria-label="Emoji da pergunta"
                      />
                    </div>
                    <div className="field grow">
                      <label className="field__label">Texto da pergunta</label>
                      <input
                        className="input"
                        value={question.text}
                        onChange={(event) => updateQuestion(qIndex, { text: event.target.value })}
                        placeholder="Qual é a pergunta?"
                      />
                    </div>
                    <div className="field" style={{ width: 120 }}>
                      <label className="field__label">Tempo (s)</label>
                      <input
                        className="input"
                        type="number"
                        min="5"
                        max="60"
                        value={question.time}
                        onChange={(event) =>
                          updateQuestion(qIndex, { time: Number(event.target.value) || 25 })
                        }
                      />
                    </div>
                  </div>

                  <div className="stack stack--tight">
                    {question.answers.map((answer, aIndex) => (
                      <div className="answer-editor" key={`${question.id}-${aIndex}`}>
                        <button
                          type="button"
                          className={`answer-editor__pick ${
                            question.correct === aIndex ? 'answer-editor__pick--on' : ''
                          }`}
                          onClick={() => updateQuestion(qIndex, { correct: aIndex })}
                          aria-label={`Marcar alternativa ${aIndex + 1} como correta`}
                          aria-pressed={question.correct === aIndex}
                        >
                          {question.correct === aIndex ? '✓' : aIndex + 1}
                        </button>
                        <input
                          className="input"
                          value={answer.text}
                          onChange={(event) => updateAnswer(qIndex, aIndex, event.target.value)}
                          placeholder={`Alternativa ${aIndex + 1}`}
                        />
                        <button
                          type="button"
                          className="answer-editor__remove"
                          onClick={() => removeAnswer(qIndex, aIndex)}
                          disabled={question.answers.length <= 2}
                          aria-label={`Remover alternativa ${aIndex + 1}`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="row row--between">
                    <button
                      type="button"
                      className="btn btn--quiet"
                      onClick={() => addAnswer(qIndex)}
                      disabled={question.answers.length >= 6}
                    >
                      + Alternativa
                    </button>
                    <span className="faint" style={{ fontSize: '0.85rem' }}>
                      A alternativa com ✓ é a correta.
                    </span>
                  </div>

                  <div className="field">
                    <label className="field__label">Explicação (aparece depois da resposta)</label>
                    <textarea
                      className="textarea"
                      value={question.explanation}
                      onChange={(event) => updateQuestion(qIndex, { explanation: event.target.value })}
                      placeholder="Por que essa é a resposta certa?"
                      style={{ minHeight: 70 }}
                    />
                  </div>
                </div>
              </section>
            ))}

            <button type="button" className="btn btn--ghost btn--block" onClick={addQuestion}>
              + Adicionar pergunta
            </button>
          </div>

          <aside className="stack" style={{ position: 'sticky', top: 78 }}>
            <section className="paper">
              <h2 className="paper__title" style={{ fontSize: '1.15rem' }}>
                Sobre o quiz
              </h2>
              <div className="stack">
                <div className="field">
                  <label className="field__label">Título</label>
                  <input
                    className="input"
                    value={quiz.title}
                    onChange={(event) => updateQuiz({ title: event.target.value })}
                    placeholder="Ex.: Brasil de ponta a ponta"
                  />
                </div>

                <div className="field">
                  <label className="field__label">Descrição</label>
                  <textarea
                    className="textarea"
                    value={quiz.description}
                    onChange={(event) => updateQuiz({ description: event.target.value })}
                    placeholder="Uma linha sobre o que este quiz cobre."
                    style={{ minHeight: 70 }}
                  />
                </div>

                <div className="field">
                  <label className="field__label">Tema</label>
                  <input
                    className="input"
                    value={quiz.category}
                    onChange={(event) => updateQuiz({ category: event.target.value })}
                    placeholder="Ex.: Ciências"
                  />
                </div>

                <div className="field">
                  <label className="field__label">Emoji</label>
                  <div className="row row--wrap" style={{ gap: 6 }}>
                    {EMOJI_CHOICES.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        className={`emoji-bar__btn ${
                          quiz.emoji === emoji ? 'answer-editor__pick--on' : ''
                        }`}
                        onClick={() => updateQuiz({ emoji })}
                        aria-label={`Usar ${emoji}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {problems.length > 0 && (
              <section className="panel">
                <h3 className="panel__title">Falta resolver</h3>
                <ul className="stack stack--tight" style={{ paddingLeft: 18, margin: 0 }}>
                  {problems.map((problem) => (
                    <li key={problem} className="muted" style={{ fontSize: '0.9rem' }}>
                      {problem}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </main>
    </>
  )
}
