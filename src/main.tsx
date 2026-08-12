import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// מסך הפתיחה מוסתר אחרי שהאפליקציה עלתה בפועל
const splash = document.getElementById('splash')
if (splash) {
  window.setTimeout(() => {
    splash.classList.add('hide')
    window.setTimeout(() => splash.remove(), 500)
  }, 650)
}
