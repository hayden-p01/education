import { Link } from 'react-router-dom'
import { AREAS } from '../content/areas'
import { entriesByGroup } from '../content/registry'
import type { Group } from '../content/types'
import { countDone, useProgress } from './progress'

export function DeepOverview({ group }: { group: Group }) {
  const area = AREAS[group]
  const items = entriesByGroup(group)
  const progress = useProgress()
  const { done, total } = countDone(progress, items.map((i) => i.path))
  return (
    <div className="page">
      <article className="page-main">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span>Deep dives</span>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{area.label}</span>
        </nav>
        <header className="title-block">
          <div className="eyebrow-row">
            <p className="eyebrow">{area.kicker}</p>
            <span className="badge-outline" title="Content pending: this page is an outline">Outline</span>
          </div>
          <h1>{area.label}</h1>
          <p className="goal">{area.lede}</p>
          <div className="title-rule" aria-hidden="true" />
        </header>
        <p className="muted-line">{done} of {total} chapters done</p>
        <ol className="chapter-list">
          {items.map((e) => (
            <li key={e.path}>
              <Link to={e.path} className={progress.done[e.path] ? 'chapter is-done' : 'chapter'}>
                <span className="n">{e.number}</span>
                <span className="ct">
                  <strong>{e.title}</strong>
                  {e.goal && <span>{e.goal}</span>}
                </span>
                <span className="tick" aria-hidden="true">{progress.done[e.path] ? '✓' : '→'}</span>
              </Link>
            </li>
          ))}
        </ol>
      </article>
    </div>
  )
}
