import { usePrefs } from '../lib/prefs.jsx'

const SHAPES = ['▲', '●', '■', '◆', '★', '⬢']

export default function AnswerGrid({
  question,
  myAnswer,
  revealed,
  onAnswer,
  disabled = false
}) {
  const { colorblind } = usePrefs()

  if (!question) return null

  return (
    <div className="answer-grid" role="group" aria-label="Alternativas">
      {question.answers.map((answer, index) => {
        const picked = myAnswer?.answerIndex === index
        const isCorrect = revealed && answer.correct === true
        const isWrong = revealed && picked && !isCorrect
        const dim = revealed && !isCorrect

        const classes = [
          'answer-wrap',
          disabled && !picked ? 'answer-wrap--locked' : '',
          isCorrect ? 'answer-wrap--correct' : ''
        ]
          .filter(Boolean)
          .join(' ')

        return (
          <div className={classes} key={`${answer.index}-${index}`}>
            <button
              type="button"
              className={[
                'answer',
                isCorrect ? 'answer--correct' : '',
                isWrong ? 'answer--wrong' : '',
                dim ? 'answer--dim' : '',
                picked && !isWrong ? 'answer--mine' : ''
              ]
                .filter(Boolean)
                .join(' ')}
              data-index={index}
              disabled={disabled}
              aria-pressed={picked}
              onClick={() => onAnswer?.(index)}
            >
              {colorblind && <span className="answer__shape">{SHAPES[index]}</span>}
              {isCorrect && <span className="answer__flag">Certa</span>}
              {isWrong && <span className="answer__flag">Sua</span>}
              <span className="answer__text">{answer.text}</span>
              <span className="answer__index" aria-hidden="true">
                {index + 1}
              </span>
            </button>
          </div>
        )
      })}
    </div>
  )
}
