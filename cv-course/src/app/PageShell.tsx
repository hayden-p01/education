import { Suspense } from 'react'
import { Link } from 'react-router-dom'
import { AREAS } from '../content/areas'
import { neighbours, prereqEntries, usedIn } from '../content/registry'
import type { RouteEntry } from '../content/types'
import { MiniToc } from './MiniToc'
import { progressStore, useProgress } from './progress'
import { useEffect } from 'react'

function Crumbs({ entry }: { entry: RouteEntry }) {
  const area = AREAS[entry.group]
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      <span aria-hidden="true">/</span>
      {entry.group === 'course' ? (
        <span>Course</span>
      ) : (
        <>
          <span>Deep dives</span>
          <span aria-hidden="true">/</span>
          <Link to={area.base}>{area.label}</Link>
        </>
      )}
      <span aria-hidden="true">/</span>
      <span aria-current="page">{entry.number ? `${entry.number} ` : ''}{entry.short ?? entry.title}</span>
    </nav>
  )
}

function eyebrow(entry: RouteEntry): string {
  return entry.group === 'course' ? `Module ${entry.number}` : `Chapter ${entry.number}`
}

/** "NN Title", prefixed with the area label for deep-dive pages. */
function refLabel(e: RouteEntry): string {
  const base = `${e.number ? e.number + ' ' : ''}${e.title}`
  return e.group === 'course' ? base : `${AREAS[e.group].label}: ${base}`
}

function Prereqs({ entry }: { entry: RouteEntry }) {
  const list = prereqEntries(entry)
  if (list.length === 0) return null
  const label = entry.group !== 'course' && list.some((e) => e.group === 'course') ? 'Builds on:' : 'Prerequisites:'
  return (
    <p className="prereqs">
      <b>{label}</b>
      {list.map((e, i) => (
        <span key={e.path}>
          {i > 0 && ', '}
          <Link to={e.path}>{refLabel(e)}</Link>
        </span>
      ))}
    </p>
  )
}

function UsedIn({ entry }: { entry: RouteEntry }) {
  const list = usedIn(entry.path)
  if (list.length === 0) return null
  const groups = [...new Set(list.map((e) => e.group))]
  return (
    <aside className="used-in" aria-label="Used in">
      <h4>Used in</h4>
      <dl>
        {groups.map((g) => (
          <div key={g}>
            <dt>{AREAS[g].label}</dt>
            <dd>
              <ul>
                {list.filter((e) => e.group === g).map((e) => (
                  <li key={e.path}>
                    <Link to={e.path}>{e.number} {e.title}</Link>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}

export function PageShell({ entry }: { entry: RouteEntry }) {
  const progress = useProgress()
  const done = !!progress.done[entry.path]
  const { prev, next } = neighbours(entry.path)
  const Page = entry.Component

  useEffect(() => {
    progressStore.setLast(entry.path)
    const prevTitle = document.title
    document.title = `${entry.number ? entry.number + ' ' : ''}${entry.title} · Pixels to Worlds`
    return () => {
      document.title = prevTitle
    }
  }, [entry])

  return (
    <div className="page">
      <article className="page-main">
        <Crumbs entry={entry} />
        <header className="title-block">
          <div className="eyebrow-row">
            <p className="eyebrow">{eyebrow(entry)}</p>
            {entry.status === 'outline' && (
              <span className="badge-outline" title="Content pending: this page is an outline">Outline</span>
            )}
          </div>
          <h1>{entry.title}</h1>
          {entry.chips && entry.chips.length > 0 && (
            <div className="chips">
              {entry.chips.map((c) => (
                <span key={c} className="chip">{c}</span>
              ))}
            </div>
          )}
          {entry.goal && <p className="goal">{entry.goal}</p>}
          <Prereqs entry={entry} />
          <div className="title-rule" aria-hidden="true" />
        </header>

        <div className="prose">
          <Suspense fallback={<p className="loading">Loading…</p>}>
            <Page />
          </Suspense>
        </div>

        <UsedIn entry={entry} />

        <div className="done-row">
          <button type="button" className={done ? 'done-btn is-done' : 'done-btn'} aria-pressed={done} onClick={() => progressStore.toggleDone(entry.path)}>
            <span className="box" aria-hidden="true">{done ? '✓' : ''}</span>
            {done ? 'Marked as done' : 'Mark as done'}
          </button>
        </div>

        <nav className="pager" aria-label="Previous and next">
          {prev ? (
            <Link to={prev.path} className="pager-link prev" rel="prev">
              <span className="dir">← Previous</span>
              <span className="ttl">{prev.number ? `${prev.number} ` : ''}{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={next.path} className="pager-link next" rel="next">
              <span className="dir">Next →</span>
              <span className="ttl">{next.number ? `${next.number} ` : ''}{next.title}</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
      <aside className="page-toc">
        <MiniToc headings={entry.headings} />
      </aside>
    </div>
  )
}
