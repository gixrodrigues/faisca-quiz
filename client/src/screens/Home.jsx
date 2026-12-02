import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import TopBar from '../components/TopBar.jsx'
import QuizCard from '../components/QuizCard.jsx'
import RoomPicker from '../components/RoomPicker.jsx'
import { fetchQuizzes } from '../lib/quizzes.js'
import { createRoom } from '../lib/roomClient.js'
import { rememberHostRoom } from '../lib/storage.js'
import { sfx } from '../lib/sound.js'
import { useNavigate } from 'react-router-dom'

const STEPS = [
  {
    title: 'Escolha ou escreva o quiz',
    body: 'Use um dos quizzes da biblioteca ou monte o seu no editor — com as alternativas, o tempo de cada pergunta e a explicação do gabarito.'
  },
  {
    title: 'Abra a sala',
    body: 'O Faísca gera um código de cinco caracteres. Quem digitar o código entra na partida direto no celular, sem instalar nada.'
  },
  {
    title: 'Jogue e reveja',
    body: 'Resposta rápida vale mais pontos e acertos seguidos formam uma sequência. No fim: pódio, ranking e as estatísticas de cada participante.'
  }
]

export default function Home() {
  const navigate = useNavigate()
  const [quizzes, setQuizzes] = useState([])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchQuizzes().then(setQuizzes)
  }, [])

  const startWith = async (quiz) => {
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

  const featured = quizzes.slice(0, 3)

  return (
    <>
      <TopBar />

      <main>
        <section className="shell hero">
          <div>
            <span className="hero__kicker">Quiz ao vivo · salas de verdade</span>
            <h1 className="hero__title">
              Acenda a <em>sala</em> inteira.
            </h1>
            <p className="hero__lead">
              Crie um quiz em minutos, abra uma sala com um código de cinco caracteres e veja
              todo mundo respondendo ao mesmo tempo. Placar ao vivo, sequência de acertos e
              pódio no fim — no celular de cada um.
            </p>

            <div className="hero__actions">
              <button
                type="button"
                className="btn btn--primary btn--lg"
                onClick={() => setPickerOpen(true)}
              >
                Criar uma sala
              </button>
              <Link to="/entrar" className="btn btn--ghost btn--lg">
                Entrar com código
              </Link>
              <Link to="/criar" className="btn btn--quiet btn--lg">
                Escrever meu quiz
              </Link>
            </div>

            {error && <p className="note note--danger">{error}</p>}
          </div>

          <div className="hero__stage" aria-hidden="true">
            <span className="hero__glow" />
            {featured.map((quiz, index) => (
              <div className={`hero__card hero__card--${index + 1}`} key={quiz.id}>
                <div className="hero__card-emoji">{quiz.emoji || '✨'}</div>
                <div className="hero__card-title">{quiz.title}</div>
                <div className="hero__card-meta">
                  {quiz.questionCount ?? quiz.questions?.length ?? 0} perguntas ·{' '}
                  {quiz.category || 'Geral'}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="shell">
          <div className="row row--between" style={{ marginBottom: 20 }}>
            <h2 style={{ margin: 0 }}>Comece por um quiz pronto</h2>
            <Link to="/biblioteca" className="btn btn--quiet">
              Ver a biblioteca toda
            </Link>
          </div>

          {quizzes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__emoji">🔌</div>
              <p>Não consegui falar com o servidor ainda. Se ele estiver desligado, os quizzes do
                seu navegador ainda aparecem aqui.</p>
            </div>
          ) : (
            <div className="shelf">
              {quizzes.slice(0, 6).map((quiz) => (
                <QuizCard
                  key={quiz.id}
                  quiz={quiz}
                  onSelect={() => startWith(quiz)}
                  footer={
                    busy === quiz.id ? (
                      <span className="player-row__meta">abrindo a sala…</span>
                    ) : null
                  }
                />
              ))}
            </div>
          )}
        </section>

        <section className="shell" style={{ paddingTop: 40 }}>
          <h2>Como funciona</h2>
          <div className="steps">
            {STEPS.map((step, index) => (
              <div className="step" key={step.title}>
                <span className="step__n">Passo {index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {pickerOpen && (
        <RoomPicker quizzes={quizzes} onClose={() => setPickerOpen(false)} />
      )}
    </>
  )
}
