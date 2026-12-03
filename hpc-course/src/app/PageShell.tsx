import { Suspense } from 'react'
import { Link } from 'react-router-dom'
import { AREAS } from '../content/areas'
import { buildsOnEntries, neighbours, relatedEntries } from '../content/registry'
import type { RouteEntry } from '../content/types'
import { MiniToc } from './MiniToc'
import { progressStore, useProgress } from './progress'
import { READING_RULE } from '../content/readingTime'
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
  if (entry.group === 'course') return `Module ${entry.number}`
  if (entry.group === 'matmul') return entry.number?.startsWith('K') ? `Kernel ${entry.number.slice(1)}` : `Section ${entry.number}`
  return `Section ${entry.number}`
}

/** "NN Title", prefixed with the area label for deep-dive pages. */
function refLabel(e: RouteEntry): string {
  const base = `${e.number ? e.number + ' ' : ''}${e.title}`
  return e.group === 'course' ? base : `${AREAS[e.group].label}: ${base}`
}

function LinkList({ label, list, className = 'prereqs' }: { label: string; list: RouteEntry[]; className?: string }) {
  if (list.length === 0) return null
  return (
    <p className={className}>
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

export function PageShell({ entry }: { entry: RouteEntry }) {
  const progress = useProgress()
  const done = !!progress.done[entry.path]
  const { prev, next } = neighbours(entry.path)
  const Page = entry.Component

  useEffect(() => {
    progressStore.setLast(entry.path)
    const prevTitle = document.title
    document.title = `${entry.number ? entry.number + ' ' : ''}${entry.title} · From SISD to Silicon`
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
            {entry.minutes != null && <span className="minutes" title={READING_RULE}>≈ {entry.minutes} min</span>}
          </div>
          <h1>{entry.title}</h1>
          {entry.chips && entry.chips.length > 0 && (
            <div className="chips">
              {entry.chips.map((c, i) => (
                <span key={c} className={i === 0 && /^(Flynn|Applies|Block-level|Domain|Every)/.test(c) ? 'chip flynn' : 'chip'}>{c}</span>
              ))}
            </div>
          )}
          {entry.goal && <p className="goal">{entry.goal}</p>}
          <LinkList label="Builds on:" list={buildsOnEntries(entry)} />
          <LinkList label="Related (optional):" list={relatedEntries(entry)} className="prereqs related" />
          <div className="title-rule" aria-hidden="true" />
        </header>

        <div className="prose">
          <Suspense fallback={<p className="loading">Loading…</p>}>
            <Page />
          </Suspense>
        </div>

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
