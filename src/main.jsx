import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { hydrate, initCaps, getProgress } from '@/lib/store'

// Always the white (light) design, even when the viewer or the system is in dark mode.
document.documentElement.classList.remove('dark')
document.documentElement.style.colorScheme = 'light'

let started = false
function start(data) {
  if (started) return
  started = true
  hydrate(data)
  createRoot(document.getElementById('root')).render(<App />)
  initCaps()
  const hot = window.claude && window.claude.hot
  if (hot && hot.snapshot) hot.snapshot(() => getProgress())
}

const hot = window.claude && window.claude.hot
if (hot && hot.ready) hot.ready(start)
else start((hot && hot.data) || {})
