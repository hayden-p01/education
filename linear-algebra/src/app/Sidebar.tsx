import { Fragment } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { PARTS } from '../content/areas'
import { entriesByGroup } from '../content/registry'
import { useAdvancedMode } from './advancedMode'
import { countDone, useProgress } from './progress'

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

export function Sidebar({ onNavigate }: { onNavigate: () => void }) {
  const progress = useProgress()
  const [advancedMode] = useAdvancedMode()
  const course = entriesByGroup('course', advancedMode)
  const deep = entriesByGroup('deep')
  const { done, total } = countDone(progress, course.map((e) => e.path))
  const deepDone = countDone(progress, deep.map((e) => e.path))
  return (
    <nav className="sidebar-inner" aria-label="Course outline">
      <Link to="/" className="brand" onClick={onNavigate}>
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 22 22" width="18" height="18">
            <path className="bm-grid" d="M5 17L8 6L19 6L16 17ZM6.5 11.5L17.5 11.5M13.5 6L10.5 17" />
            <path className="bm-arrow" d="M5 17L16 17M13.6 15.4L16 17L13.6 18.6" />
            <path className="bm-arrow heat" d="M5 17L8 6M6 8.6L8 6L9.4 8.6" />
          </svg>
        </span>
        <span>
          <span className="brand-name">Grids to Gradients</span>
          <span className="brand-sub">Linear algebra · intuition first</span>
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

      <p className="group-h">
        Deep dives <span className="count">{deepDone.done}/{deepDone.total}</span>
      </p>
      <ol className="modules">
        {deep.map((e) => (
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

      <p className="group-h">Reference</p>
      <ol className="modules">
        <li>
          <NavLink to="/glossary" className="nav-item nav-ref" onClick={onNavigate}>
            <span className="t">Glossary</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/intuitions" className="nav-item nav-ref" onClick={onNavigate}>
            <span className="t">Intuitions</span>
          </NavLink>
        </li>
      </ol>
    </nav>
  )
}
