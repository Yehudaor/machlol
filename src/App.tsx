import { useEffect, useState } from 'react'
import { TOPICS, type TopicId } from './data/questions'
import { buildItems, type QuizItem } from './lib/quiz'
import {
  loadProgress,
  recordAnswer,
  recordRound,
  saveProgress,
  type Progress,
} from './lib/storage'
import { Home } from './ui/Home'
import { Quiz } from './ui/Quiz'
import { Result } from './ui/Result'
import { Credits } from './ui/Credits'
import { Gallery } from './ui/Gallery'

type Screen = 'home' | 'quiz' | 'result' | 'credits' | 'gallery'
type Topic = TopicId | 'mixed'

const ROUND_SIZE = 10

const topicLabel = (t: Topic) =>
  t === 'mixed' ? 'מעורבב' : (TOPICS.find((x) => x.id === t)?.label ?? t)

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [progress, setProgress] = useState<Progress>(loadProgress)
  const [items, setItems] = useState<QuizItem[]>([])
  const [index, setIndex] = useState(0)
  const [roundCorrect, setRoundCorrect] = useState(0)
  const [topic, setTopic] = useState<Topic>('mixed')

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  function start(t: Topic) {
    const built = buildItems(t, ROUND_SIZE)
    if (built.length === 0) return
    setTopic(t)
    setItems(built)
    setIndex(0)
    setRoundCorrect(0)
    setScreen('quiz')
  }

  function handleAnswer(item: QuizItem, chosen: string) {
    const ok = chosen === item.correct
    if (ok) setRoundCorrect((c) => c + 1)
    setProgress((p) => recordAnswer(p, item.key, ok))
  }

  function handleNext() {
    if (index + 1 >= items.length) {
      const pct = Math.round((roundCorrect / items.length) * 100)
      setProgress((p) => recordRound(p, topic, pct))
      setScreen('result')
    } else {
      setIndex((i) => i + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <h1>מַכְלוֹל</h1>
          <span className="sub">ידע כללי</span>
        </div>
        {screen !== 'home' && screen !== 'quiz' && (
          <button className="ghost-btn" onClick={() => setScreen('home')}>
            מסך הבית
          </button>
        )}
      </header>

      {screen === 'home' && (
        <Home
          progress={progress}
          onStart={start}
          onCredits={() => setScreen('credits')}
          onGallery={() => setScreen('gallery')}
        />
      )}

      {screen === 'quiz' && items.length > 0 && (
        <Quiz
          items={items}
          index={index}
          onAnswer={handleAnswer}
          onNext={handleNext}
          onQuit={() => setScreen('home')}
        />
      )}

      {screen === 'result' && (
        <Result
          correct={roundCorrect}
          total={items.length}
          topicLabel={topicLabel(topic)}
          onAgain={() => start(topic)}
          onHome={() => setScreen('home')}
        />
      )}

      {screen === 'credits' && <Credits onBack={() => setScreen('home')} />}

      {screen === 'gallery' && <Gallery onBack={() => setScreen('home')} />}

      <footer className="footer">
        <div className="rule" />
        <div className="by">ALUSH&nbsp;STUDIO</div>
      </footer>
    </div>
  )
}
