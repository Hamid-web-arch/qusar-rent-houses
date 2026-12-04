'use client'
import { useSyncExternalStore } from 'react'
import { Moon, Sun } from 'lucide-react'
import { THEME_KEY } from '@/lib/theme'

const EVENT = 'themechange'

function subscribe(callback) {
  // Seçim yoxdursa, sistem ayarı dəyişəndə (məs. axşam telefon tündə keçəndə) sayt da dəyişsin
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const onSystem = (e) => {
    if (localStorage.getItem(THEME_KEY)) return
    document.documentElement.classList.toggle('dark', e.matches)
    callback()
  }
  media.addEventListener('change', onSystem)
  window.addEventListener(EVENT, callback)
  window.addEventListener('storage', callback) // başqa tabda dəyişəndə
  return () => {
    media.removeEventListener('change', onSystem)
    window.removeEventListener(EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

const getSnapshot = () => document.documentElement.classList.contains('dark')
const getServerSnapshot = () => null // serverdə rejim bilinmir: ikon brauzerdə görünür

function setTheme(dark) {
  const root = document.documentElement
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduce) root.classList.add('theme-transition')
  root.classList.toggle('dark', dark)
  try {
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
  } catch {
    // gizli rejimdə yaddaş olmaya bilər: seçim bu səhifədə qalır
  }
  window.dispatchEvent(new Event(EVENT))
  if (!reduce) window.setTimeout(() => root.classList.remove('theme-transition'), 300)
}

// labels: { dark: 'Tünd rejim', light: 'Açıq rejim' }
export default function ThemeToggle({ labels, className = '' }) {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const label = dark ? labels.light : labels.dark
  return (
    <button
      type="button"
      onClick={() => setTheme(!dark)}
      aria-label={label}
      title={label}
      className={`relative flex h-10 w-10 items-center justify-center rounded-full text-pine-900 transition-colors hover:bg-pine-50 ${className}`}
    >
      {dark === null ? (
        <span className="h-5 w-5" aria-hidden="true" />
      ) : (
        <span key={dark ? 'sun' : 'moon'} className="animate-theme-icon" aria-hidden="true">
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </span>
      )}
    </button>
  )
}
