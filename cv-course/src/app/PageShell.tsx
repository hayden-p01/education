import { Suspense } from 'react'
import { Link } from 'react-router-dom'
import { AREAS } from '../content/areas'
import { findEntry, isAdvanced, neighbours, prereqEntries, relatedEntries, usedIn } from '../content/registry'
import type { RouteEntry } from '../content/types'
import { useAdvancedMode } from './advancedMode'
import { MiniToc } from './MiniToc'
import { findLaRoute, laHref } from '../content/laRoutes'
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
        <>
          <span>Course</span>
          {isAdvanced(entry) && (
            <>
              <span aria-hidden="true">/</span>
              <span>Advanced</span>
            </>
          )}
        </>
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
  if (isAdvanced(entry)) return `Advanced ${entry.number}`
  return entry.group === 'course' ? `Module ${entry.number}` : `Chapter ${entry.number}`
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
          {isAdvanced(e) && <span className="adv-badge" title="Advanced track">Adv</span>}
        </span>
      ))}
    </p>
  )
}

function Prereqs({ entry }: { entry: RouteEntry }) {
  const list = prereqEntries(entry)
  const label = 'Builds on:'
  return (
    <>
      <LinkList label={label} list={list} />
      <LinkList label="Related (optional):" list={relatedEntries(entry)} className="prereqs related" />
    </>
  )
}

function UsedIn({ entry, advanced }: { entry: RouteEntry; advanced: boolean }) {
  const all = usedIn(entry.path, advanced)
  if (all.length === 0) return null
  const adv = all.filter(isAdvanced)
  const list = all.filter((e) => !isAdvanced(e))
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
        {adv.length > 0 && (
          <div>
            <dt>Advanced track</dt>
            <dd>
              <ul>
                {adv.map((e) => (
                  <li key={e.path}>
                    <Link to={e.path}>{e.number} {e.title}</Link>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>
    </aside>
  )
}

export function PageShell({ entry }: { entry: RouteEntry }) {
  const progress = useProgress()
  const done = !!progress.done[entry.path]
  const [advancedMode, setAdvancedMode] = useAdvancedMode()
  const { prev, next } = neighbours(entry.path, advancedMode)
  const adv = isAdvanced(entry)
  const parent = entry.parent ? findEntry(entry.parent) : undefined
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
          {adv && !advancedMode && (
            <div className="adv-banner" role="note">
              <p>This page is part of the optional advanced track. Advanced mode is off, so the track is hidden from the sidebar, search, prev/next and progress.</p>
              <button type="button" className="btn" onClick={() => setAdvancedMode(true)}>Turn on advanced mode</button>
            </div>
          )}
          <div className="eyebrow-row">
            <p className="eyebrow">{eyebrow(entry)}</p>
            {adv && <span className="adv-badge is-lg" title="Advanced track">Advanced</span>}
            {entry.minutes != null && <span className="minutes" title={READING_RULE}>≈ {entry.minutes} min</span>}
            {entry.status === 'outline' && (
              <span className="badge-outline" title="Outline: this page lists what it will cover. The prose is not written yet.">Outline</span>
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
          {adv && parent && (
            <p className="follows">
              Follows module <Link to={parent.path}>{parent.number} {parent.title}</Link>
            </p>
          )}
          {entry.goal && <p className="goal">{entry.goal}</p>}
          <Prereqs entry={entry} />
          {entry.background && entry.background.length > 0 && (
            <p className="prereqs background">
              <b>Linear algebra background (optional):</b>{' '}
              {entry.background.map((ref, i) => {
                const r = findLaRoute(ref.la)
                return (
                  <span key={ref.la}>
                    {i > 0 && ', '}
                    <a href={laHref(ref.la)}>
                      LA {r?.number} {r?.title}
                    </a>
                    {r?.advanced && ' (LA advanced)'}
                    {ref.why && ` (${ref.why})`}
                  </span>
                )
              })}
            </p>
          )}
          <div className="title-rule" aria-hidden="true" />
        </header>

        <div className="prose">
          <Suspense fallback={<p className="loading">Loading…</p>}>
            <Page />
          </Suspense>
        </div>

        <UsedIn entry={entry} advanced={advancedMode} />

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
