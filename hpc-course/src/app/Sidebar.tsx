import { useState, type CSSProperties } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AREAS } from '../content/areas'
import { entriesByGroup } from '../content/registry'
import type { Group } from '../content/types'
import { countDone, useProgress } from './progress'

const DEEP: Group[] = ['mindset', 'matmul', 'flash']

/** Estimated minutes, shown muted at the right of a sidebar item. */
function Mins({ m }: { m?: number }) {
  return m == null ? <span /> : <span className="mins" aria-label={`about ${m} minutes`}>≈{m} min</span>
}

function Tick({ on }: { on: boolean }) {
  return (
    <span className={on ? 'tick on' : 'tick'} aria-hidden={!on} title={on ? 'Done' : undefined}>
      {on ? '✓' : ''}
    </span>
  )
}

function DeepGroup({ group, onNavigate }: { group: Group; onNavigate: () => void }) {
  const { pathname } = useLocation()
  const area = AREAS[group]
  const items = entriesByGroup(group)
  const progress = useProgress()
  const inside = pathname.startsWith(area.base)
  const [manual, setManual] = useState<boolean | null>(null)
  const open = manual ?? inside
  const { done, total } = countDone(progress, items.map((i) => i.path))
  const id = `deep-${group}`
  return (
    <li className="deep-group">
      <div className={inside ? 'deep-head is-inside' : 'deep-head'}>
        <button type="button" className="chev" aria-expanded={open} aria-controls={id} onClick={() => setManual(!open)} aria-label={`${open ? 'Collapse' : 'Expand'} ${area.label}`}>
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
            <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <NavLink to={area.base} end className="deep-title" onClick={onNavigate}>
          {area.label}
        </NavLink>
        <span className="count">
          {done}/{total}
        </span>
      </div>
      {open && (
        <ol id={id} className="chapters">
          {items.map((e) => (
            <li key={e.path}>
              <NavLink to={e.path} className="nav-item" onClick={onNavigate}>
                <span className="n">{e.number}</span>
                <span className="t">{e.short ?? e.title}</span>
                <Mins m={e.minutes} />
              <Tick on={!!progress.done[e.path]} />
              </NavLink>
            </li>
          ))}
        </ol>
      )}
    </li>
  )
}

export function Sidebar({ onNavigate }: { onNavigate: () => void }) {
  const progress = useProgress()
  const course = entriesByGroup('course')
  const { done, total } = countDone(progress, course.map((e) => e.path))
  return (
    <nav className="sidebar-inner" aria-label="Course outline">
      <Link to="/" className="brand" onClick={onNavigate}>
        <span className="brand-mark" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <i key={i} style={{ ['--i' as string]: i } as CSSProperties} />
          ))}
        </span>
        <span>
          <span className="brand-name">From SISD to Silicon</span>
          <span className="brand-sub">HPC refresher · C++ first</span>
        </span>
      </Link>

      <p className="group-h">
        Course <span className="count">{done}/{total}</span>
      </p>
      <ol className="modules">
        {course.map((e) => (
          <li key={e.path}>
            <NavLink to={e.path} className="nav-item" onClick={onNavigate}>
              <span className="n">{e.number}</span>
              <span className="t">{e.short ?? e.title}</span>
              <Mins m={e.minutes} />
              <Tick on={!!progress.done[e.path]} />
            </NavLink>
          </li>
        ))}
      </ol>

      <p className="group-h">Deep dives</p>
      <ul className="deeps">
        {DEEP.map((g) => (
          <DeepGroup key={g} group={g} onNavigate={onNavigate} />
        ))}
      </ul>

      <p className="group-h">Reference</p>
      <ul className="deeps">
        <li>
          <NavLink to="/glossary" className="nav-item nav-ref" onClick={onNavigate}>
            <span className="t">Glossary</span>
          </NavLink>
        </li>
      </ul>
    </nav>
  )
}
