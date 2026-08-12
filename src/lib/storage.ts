const KEY = 'machlol.progress.v1'

export interface Progress {
  /** סך השאלות שנענו אי פעם */
  answered: number
  correct: number
  /** הרצף הנוכחי והשיא */
  streak: number
  bestStreak: number
  /** תוצאה אחרונה וטובה ביותר לכל נושא, כאחוז */
  bestByTopic: Record<string, number>
  /** מפתחות שאלות שנענו נכון — כדי להציג "כבר ידעת" בעתיד */
  seen: Record<string, 'correct' | 'wrong'>
}

const EMPTY: Progress = {
  answered: 0,
  correct: 0,
  streak: 0,
  bestStreak: 0,
  bestByTopic: {},
  seen: {},
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...EMPTY }
    return { ...EMPTY, ...JSON.parse(raw) }
  } catch {
    return { ...EMPTY }
  }
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* מצב פרטי / אחסון מלא — לא נורא, פשוט לא נשמר */
  }
}

export function recordAnswer(p: Progress, key: string, wasCorrect: boolean): Progress {
  const streak = wasCorrect ? p.streak + 1 : 0
  return {
    ...p,
    answered: p.answered + 1,
    correct: p.correct + (wasCorrect ? 1 : 0),
    streak,
    bestStreak: Math.max(p.bestStreak, streak),
    seen: { ...p.seen, [key]: wasCorrect ? 'correct' : 'wrong' },
  }
}

export function recordRound(p: Progress, topic: string, percent: number): Progress {
  return {
    ...p,
    bestByTopic: {
      ...p.bestByTopic,
      [topic]: Math.max(p.bestByTopic[topic] ?? 0, percent),
    },
  }
}

export function resetProgress(): Progress {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
  return { ...EMPTY }
}
