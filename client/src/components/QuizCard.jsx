import { pluralize } from '../lib/format.js'

export default function QuizCard({ quiz, onSelect, footer }) {
  return (
    <button type="button" className="quiz-card" onClick={() => onSelect?.(quiz)}>
      <div className="quiz-card__top">
        <span className="quiz-card__emoji" aria-hidden="true">
          {quiz.emoji || '✨'}
        </span>
        {quiz.source === 'custom' && <span className="tag tag--mine">Meu quiz</span>}
      </div>

      <h3 className="quiz-card__title">{quiz.title}</h3>
      <p className="quiz-card__desc">{quiz.description || 'Sem descrição.'}</p>

      <div className="quiz-card__foot">
        <span>
          {pluralize(quiz.questionCount ?? quiz.questions?.length ?? 0, 'pergunta', 'perguntas')}
        </span>
        <span>{quiz.category || 'Geral'}</span>
      </div>

      {footer}
    </button>
  )
}
