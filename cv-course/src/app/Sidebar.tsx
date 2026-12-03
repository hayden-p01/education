import { Fragment, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AREAS, PARTS } from '../content/areas'
import { entriesByGroup } from '../content/registry'
import { useAdvancedMode } from './advancedMode'
import type { Group } from '../content/types'
import { countDone, useProgress } from './progress'

const DEEP: Group[] = ['shelf', 'fall', 'food']

function Tick({ on }: { on: boolean }) {
  return (
    <span className={on ? 'tick on' : 'tick'} aria-hidden={!on} title={on ? 'Done' : undefined}>
      {on ? '✓' : ''}
    </span>
  )
}

/** Estimated minutes, shown muted at the right of a sidebar item. */
function Mins({ m }: { m?: number }) {
  return m == null ? <span /> : <span className="mins" aria-label={`about ${m} minutes`}>≈{m} min</span>
}

function DeepGroup({ group, onNavigate }: { group: Group; onNavigate: () => void }) {
  const { pathname } = useLocation()
  const area = AREAS[group]
  const [advancedMode] = useAdvancedMode()
  const items = entriesByGroup(group, advancedMode)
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
  const [advancedMode] = useAdvancedMode()
  const course = entriesByGroup('course', advancedMode)
  const { done, total } = countDone(progress, course.map((e) => e.path))
  return (
    <nav className="sidebar-inner" aria-label="Course outline">
      <Link to="/" className="brand" onClick={onNavigate}>
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 22 22" width="18" height="18">
            <path className="bm-corners" d="M3 8V3h5M14 3h5v5M19 14v5h-5M8 19H3v-5" />
            <circle className="bm-dot" cx="11" cy="11" r="2.6" />
          </svg>
        </span>
        <span>
          <span className="brand-name">Pixels to Worlds</span>
          <span className="brand-sub">Computer vision · Python first</span>
        </span>
      </Link>

      <p className="group-h">
        Course <span className="count">{done}/{total}</span>
      </p>
      <ol className="modules">
        {course.map((e, i) => (
          <Fragment key={e.path}>
            {e.part !== course[i - 1]?.part && (
              <li className="part-h" aria-hidden="true">
                Part {e.part} · {PARTS.find((p) => p.part === e.part)?.label}
              </li>
            )}
          <li className={e.track === 'advanced' ? 'is-adv' : undefined}>
            <NavLink to={e.path} className={e.track === 'advanced' ? 'nav-item nav-adv' : 'nav-item'} onClick={onNavigate}>
              <span className="n">{e.number}</span>
              <span className="t">
                {e.short ?? e.title}
                {e.track === 'advanced' && <span className="adv-badge" title="Advanced track">Adv</span>}
              </span>
              <Mins m={e.minutes} />
              <Tick on={!!progress.done[e.path]} />
            </NavLink>
          </li>
          </Fragment>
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
