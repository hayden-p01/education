import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTrack } from '../track/context'
import { TrackSwitch } from '../track/TrackSwitch'
import { ProgressRing } from './ProgressRing'
import { countDone, useProgress } from '../track/progress'
import type { Theme } from './theme'

type Props = {
  theme: Theme
  onToggleTheme: () => void
  onToggleSidebar: () => void
  sidebarOpen: boolean
  onSearch: () => void
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

export function TopBar({ theme, onToggleTheme, onToggleSidebar, sidebarOpen, onSearch }: Props) {
  const track = useTrack()
  const progress = useProgress(track.progress)
  const { done, total } = countDone(progress, track.entries.filter((e) => e.Component).map((e) => e.path))
  const [menu, setMenu] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menu) return
    const onDoc = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [menu])

  return (
    <header className="topbar">
      <button type="button" className="icon-btn" onClick={onToggleSidebar} aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'} aria-expanded={sidebarOpen} aria-controls="sidebar">
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
          <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>
      <Link to="/" className="top-brand">
        Lines to Layers
      </Link>
      <div className="spacer" />
      <TrackSwitch />
      <button type="button" className="search-btn" onClick={onSearch} aria-label="Search (command K)">
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <path d="M13 13l4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        <span className="lbl">Search</span>
        <kbd>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>
      <Link to="/" className="ring-link" title={`${done} of ${total} lessons done`}>
        <ProgressRing done={done} total={total} label={`${done} of ${total} lessons done`} />
        <span className="ring-txt">{done}/{total}</span>
      </Link>
      <button type="button" className="icon-btn" onClick={onToggleTheme} aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'} title={theme === 'light' ? 'Dark theme' : 'Light theme'}>
        {theme === 'dark' ? (
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <circle cx="10" cy="10" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M16.5 11.8A6.8 6.8 0 018.2 3.5 7 7 0 1016.5 11.8z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        )}
      </button>
      <div className="menu-wrap" ref={menuRef}>
        <button type="button" className="icon-btn" onClick={() => { setMenu(!menu); setConfirm(false) }} aria-label="Settings" aria-haspopup="menu" aria-expanded={menu}>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <circle cx="4.5" cy="10" r="1.5" fill="currentColor" />
            <circle cx="10" cy="10" r="1.5" fill="currentColor" />
            <circle cx="15.5" cy="10" r="1.5" fill="currentColor" />
          </svg>
        </button>
        {menu && (
          <div className="menu" role="menu">
            <p className="menu-h">Settings</p>
            <p className="menu-note">Progress is saved in this browser only. {done} of {total} lessons done.</p>
            {!confirm ? (
              <button type="button" role="menuitem" className="menu-item danger" onClick={() => setConfirm(true)}>
                Reset progress…
              </button>
            ) : (
              <div className="menu-confirm">
                <span>Clear all progress?</span>
                <button type="button" className="btn" onClick={() => { track.progress.reset(); setMenu(false); setConfirm(false) }}>
                  Yes, reset
                </button>
                <button type="button" className="btn" onClick={() => setConfirm(false)}>
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
