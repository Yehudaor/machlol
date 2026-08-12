import { PEOPLE, CATEGORY_LABELS, type Person } from '../data/people'
import { ALL_QUESTIONS, type Question, type TopicId } from '../data/questions'
import imagesRaw from '../data/images.json'

export interface ImageMeta {
  file: string
  license: string
  artist: string
  credit: string
  source: string
  via: string
}

export const IMAGES = imagesRaw as Record<string, ImageMeta>

/** נתיב לתמונה, מכבד את base של Vite כדי ש־GitHub Pages יעבוד */
export const portraitUrl = (file: string) => `${import.meta.env.BASE_URL}portraits/${file}`

export interface QuizItem {
  key: string
  topic: TopicId
  prompt: string
  image?: { src: string; authentic: boolean }
  options: string[]
  correct: string
  explain?: string
  /** שורת הקשר שמוצגת אחרי המענה (תקופה + תפקיד) */
  meta?: string
  facts?: string[]
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const sample = <T,>(arr: T[], n: number): T[] => shuffle(arr).slice(0, n)

/** רק דמויות שבאמת ירדה עבורן תמונה */
export const peopleWithImages = (): Person[] => PEOPLE.filter((p) => IMAGES[p.id])

function textItem(q: Question): QuizItem {
  const correct = q.options[0]
  return {
    key: q.id,
    topic: q.topic,
    prompt: q.text,
    options: shuffle(q.options),
    correct,
    explain: q.explain,
  }
}

/**
 * שאלת "זהה את האיש". המסיחים נלקחים מאותה קטגוריה — אחרת השאלה טריוויאלית
 * (תמונה של רב מול שלושה גנרלים עונה על עצמה).
 */
function personItem(person: Person, pool: Person[]): QuizItem | null {
  const image = IMAGES[person.id]
  if (!image) return null

  const sameCategory = pool.filter((p) => p.id !== person.id && p.category === person.category)
  const fallback = pool.filter((p) => p.id !== person.id && p.category !== person.category)
  const distractors = [...sample(sameCategory, 3), ...sample(fallback, 3)].slice(0, 3)
  if (distractors.length < 3) return null

  return {
    key: `person-${person.id}`,
    topic: 'people',
    prompt: 'מי האיש שבתמונה?',
    image: { src: portraitUrl(image.file), authentic: person.authenticPortrait },
    options: shuffle([person.name, ...distractors.map((d) => d.name)]),
    correct: person.name,
    meta: `${person.era} · ${person.role}`,
    facts: person.facts,
    explain: person.aka ? `ידוע גם כ: ${person.aka}` : undefined,
  }
}

/** וריאציה קשה יותר: מזהים את התחום ולא את השם */
function personRoleItem(person: Person, pool: Person[]): QuizItem | null {
  const image = IMAGES[person.id]
  if (!image) return null

  const others = [...new Set(pool.map((p) => p.category))].filter((c) => c !== person.category)
  if (others.length < 3) return null

  return {
    key: `role-${person.id}`,
    topic: 'people',
    prompt: 'לאיזה תחום שייכת הדמות שבתמונה?',
    image: { src: portraitUrl(image.file), authentic: person.authenticPortrait },
    options: shuffle([
      CATEGORY_LABELS[person.category],
      ...sample(others, 3).map((c) => CATEGORY_LABELS[c]),
    ]),
    correct: CATEGORY_LABELS[person.category],
    meta: `${person.name} · ${person.era}`,
    facts: person.facts,
  }
}

export function buildPeopleItems(): QuizItem[] {
  const pool = peopleWithImages()
  const items: QuizItem[] = []
  for (const person of pool) {
    // רוב השאלות הן זיהוי שם; אחת מכל חמש היא שאלת תחום, לגיוון
    const item = Math.random() < 0.2 ? personRoleItem(person, pool) : personItem(person, pool)
    if (item) items.push(item)
  }
  return items
}

export function buildItems(topic: TopicId | 'mixed', count = 10): QuizItem[] {
  let pool: QuizItem[]

  if (topic === 'people') {
    pool = buildPeopleItems()
  } else if (topic === 'mixed') {
    pool = [...ALL_QUESTIONS.map(textItem), ...buildPeopleItems()]
  } else {
    pool = ALL_QUESTIONS.filter((q) => q.topic === topic).map(textItem)
  }

  return shuffle(pool).slice(0, count)
}

/** כמה שאלות זמינות בפועל בכל נושא — כדי לא להציע נושא ריק */
export function availableCount(topic: TopicId | 'mixed'): number {
  if (topic === 'people') return peopleWithImages().length
  if (topic === 'mixed') return ALL_QUESTIONS.length + peopleWithImages().length
  return ALL_QUESTIONS.filter((q) => q.topic === topic).length
}
