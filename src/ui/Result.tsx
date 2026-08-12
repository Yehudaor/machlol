interface Props {
  correct: number
  total: number
  topicLabel: string
  onAgain: () => void
  onHome: () => void
}

function verdict(pct: number): { title: string; line: string } {
  if (pct === 100) return { title: 'מושלם', line: 'כל התשובות נכונות. אין מה להוסיף.' }
  if (pct >= 80) return { title: 'ידע רציני', line: 'שולט בחומר ברמה גבוהה.' }
  if (pct >= 60) return { title: 'לא רע בכלל', line: 'הבסיס יש; יש עוד מה להשלים.' }
  if (pct >= 40) return { title: 'יש על מה לעבוד', line: 'כדאי לעבור על ההסברים ולנסות שוב.' }
  return { title: 'התחלה', line: 'הסיבוב הבא כבר יהיה טוב יותר.' }
}

export function Result({ correct, total, topicLabel, onAgain, onHome }: Props) {
  const pct = Math.round((correct / total) * 100)
  const v = verdict(pct)

  const r = 66
  const circumference = 2 * Math.PI * r
  const dash = (pct / 100) * circumference

  return (
    <div className="result">
      <div className="score-ring">
        <svg width="150" height="150" viewBox="0 0 150 150">
          <circle cx="75" cy="75" r={r} fill="none" stroke="var(--bg-sunken)" strokeWidth="11" />
          <circle
            cx="75"
            cy="75"
            r={r}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
            style={{ transition: 'stroke-dasharray 0.8s cubic-bezier(0.3,0,0.2,1)' }}
          />
        </svg>
        <div className="val">
          <div className="pct">{pct}%</div>
          <div className="of">
            {correct} מתוך {total}
          </div>
        </div>
      </div>

      <h2>{v.title}</h2>
      <p>
        {v.line}
        <br />
        <span style={{ fontSize: '0.87rem', color: 'var(--text-faint)' }}>נושא: {topicLabel}</span>
      </p>

      <div className="result-actions">
        <button className="next-btn" onClick={onAgain}>
          סיבוב נוסף
        </button>
        <button className="ghost-btn" onClick={onHome}>
          חזרה למסך הבית
        </button>
      </div>
    </div>
  )
}
