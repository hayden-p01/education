import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useTrack } from './context'
import { countDone, useProgress } from './progress'
import { TRACK_BASE } from './trackRegistry'

/** The track's sidebar. The host passes its brand block and any reference links (glossary). */
export function TrackSidebar({ brand, children, onNavigate }: { brand: ReactNode; children?: ReactNode; onNavigate: () => void }) {
  const track = useTrack()
  const progress = useProgress(track.progress)
  const written = track.entries.filter((e) => e.Component)
  const { done, total } = countDone(progress, written.map((e) => e.path))
  return (
    <nav className="sidebar-inner" aria-label="Lesson list">
      {brand}
      <p className="group-h">
        Ms. Snowman <span className="count">{done}/{total} done</span>
      </p>
      <ol className="modules">
        <li>
          <NavLink to={TRACK_BASE} end className="nav-item" onClick={onNavigate}>
            <span className="n" aria-hidden="true">•</span>
            <span className="t">Start here</span>
          </NavLink>
        </li>
        {track.entries.map((e) => (
          <li key={e.path}>
            <NavLink to={e.path} className={e.Component ? 'nav-item' : 'nav-item is-soon'} onClick={onNavigate}>
              <span className="n">{e.number}</span>
              <span className="t">{e.title}</span>
              <span className="mins">{e.Component ? (e.minutes != null ? `≈${e.minutes} min` : '') : 'soon'}</span>
              <span className="tick" title={progress.done[e.path] ? 'Done' : undefined}>{progress.done[e.path] ? '✓' : ''}</span>
            </NavLink>
          </li>
        ))}
      </ol>
      {children}
    </nav>
  )
}
