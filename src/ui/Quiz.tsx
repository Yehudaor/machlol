import { useEffect, useState } from 'react'
import type { QuizItem } from '../lib/quiz'

interface Props {
  items: QuizItem[]
  index: number
  onAnswer: (item: QuizItem, chosen: string) => void
  onNext: () => void
  onQuit: () => void
}

export function Quiz({ items, index, onAnswer, onNext, onQuit }: Props) {
  const [chosen, setChosen] = useState<string | null>(null)
  const item = items[index]
  const answered = chosen !== null
  const isCorrect = chosen === item.correct

  function pick(option: string) {
    if (answered) return
    setChosen(option)
    onAnswer(item, option)
  }

  function next() {
    setChosen(null)
    onNext()
  }

  // קיצורי מקלדת: 1–4 לבחירת תשובה, Enter/רווח למעבר לשאלה הבאה
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!answered) {
        const n = Number(e.key)
        if (n >= 1 && n <= item.options.length) {
          e.preventDefault()
          pick(item.options[n - 1])
        }
        return
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <>
      <div className="quiz-head">
        <span>
          שאלה {index + 1} מתוך {items.length}
        </span>
        <button className="ghost-btn" onClick={onQuit}>
          יציאה
        </button>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${((index + (answered ? 1 : 0)) / items.length) * 100}%` }}
        />
      </div>

      <div className="card">
        {item.image && (
          <div className="portrait-wrap">
            <img
              className="portrait"
              src={item.image.src}
              alt={answered ? item.correct : 'דמות לזיהוי'}
              loading="eager"
            />
            {!item.image.authentic && (
              <p className="portrait-note">
                דיוקן מסורתי — ציור מאוחר, לא דמות אותנטית. לדמות זו לא קיים צילום.
              </p>
            )}
          </div>
        )}

        <h2 className="prompt">{item.prompt}</h2>

        <div className="options">
          {item.options.map((option) => {
            let cls = 'option'
            if (answered) {
              if (option === item.correct) cls += ' correct'
              else if (option === chosen) cls += ' wrong'
              else cls += ' dimmed'
            }
            return (
              <button key={option} className={cls} disabled={answered} onClick={() => pick(option)}>
                {option}
                {answered && option === item.correct && <span className="mark">✓</span>}
                {answered && option === chosen && option !== item.correct && (
                  <span className="mark">✕</span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {answered && (
        <>
          <div className={`feedback ${isCorrect ? 'ok' : 'bad'}`}>
            <div className="verdict">{isCorrect ? 'נכון!' : 'לא נכון'}</div>

            {!isCorrect && (
              <div className="answer-line">
                התשובה הנכונה: <strong>{item.correct}</strong>
              </div>
            )}

            {item.meta && <div className="meta">{item.meta}</div>}
            {item.explain && <div className="explain">{item.explain}</div>}

            {item.facts && item.facts.length > 0 && (
              <ul className="facts">
                {item.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
          </div>

          <button className="next-btn" onClick={next}>
            {index + 1 === items.length ? 'לסיכום' : 'לשאלה הבאה'}
          </button>
        </>
      )}
    </>
  )
}
