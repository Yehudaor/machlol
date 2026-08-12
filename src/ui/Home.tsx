import { TOPICS, type TopicId } from '../data/questions'
import { availableCount } from '../lib/quiz'
import type { Progress } from '../lib/storage'

interface Props {
  progress: Progress
  onStart: (topic: TopicId | 'mixed') => void
  onCredits: () => void
  onGallery: () => void
}

export function Home({ progress, onStart, onCredits, onGallery }: Props) {
  const accuracy =
    progress.answered > 0 ? Math.round((progress.correct / progress.answered) * 100) : 0

  return (
    <>
      <p className="lead">
        חידון ידע כללי — תורה ויהדות, ארץ ומדינה, צבא, תרבות ומדע. בחרו נושא, או צאו לסיבוב
        מעורבב מהכול.
      </p>

      {progress.answered > 0 && (
        <div className="stat-row">
          <div className="stat">
            <div className="n">{progress.answered}</div>
            <div className="l">שאלות שנענו</div>
          </div>
          <div className="stat">
            <div className="n">{accuracy}%</div>
            <div className="l">אחוז הצלחה</div>
          </div>
          <div className="stat">
            <div className="n">{progress.bestStreak}</div>
            <div className="l">רצף שיא</div>
          </div>
        </div>
      )}

      <button className="mixed-btn" onClick={() => onStart('mixed')}>
        סיבוב מעורבב
        <span className="sub">10 שאלות מכל הנושאים</span>
      </button>

      <h2 className="section-title" style={{ marginTop: 26 }}>
        או לפי נושא
      </h2>

      <div className="topic-grid">
        {TOPICS.map((t) => {
          const n = availableCount(t.id)
          const best = progress.bestByTopic[t.id]
          return (
            <button
              key={t.id}
              className="topic-card"
              disabled={n === 0}
              onClick={() => onStart(t.id)}
            >
              <span className="icon">{t.icon}</span>
              <span className="name">{t.label}</span>
              <span className="hint">{n === 0 ? 'אין עדיין שאלות' : t.hint}</span>
              {best !== undefined && <span className="best">שיא: {best}%</span>}
            </button>
          )
        })}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="ghost-btn" onClick={onGallery}>
          גלריית דמויות
        </button>
        <button className="ghost-btn" onClick={onCredits}>
          קרדיטים ומקורות
        </button>
      </div>
    </>
  )
}
