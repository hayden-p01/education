import { Suspense } from 'react'
import { Link } from 'react-router-dom'
import { AREAS } from '../content/areas'
import { CV_ADVANCED, CV_COURSE, cvHref } from '../content/cvCourse'
import { findEntry, isAdvanced, neighbours, prereqEntries, relatedEntries, usedIn } from '../content/registry'
import type { RouteEntry } from '../content/types'
import { useAdvancedMode } from './advancedMode'
import { KeyIdeasFold, KeyIdeasNav } from './KeyIdeasNav'
import { MiniToc } from './MiniToc'
import { SkimToggle } from './SkimToggle'
import { useSkimMode } from './skimMode'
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
        <span>{area.label}</span>
      )}
      <span aria-hidden="true">/</span>
      <span aria-current="page">{entry.group === 'course' && entry.number ? `${entry.number} ` : ''}{entry.short ?? entry.title}</span>
    </nav>
  )
}

function eyebrow(entry: RouteEntry): string {
  if (isAdvanced(entry)) return `Advanced lesson ${entry.number}`
  return entry.group === 'course' ? `Lesson ${entry.number}` : 'Deep dive'
}

/** "NN Title", prefixed with the area label for deep-dive pages. */
function refLabel(e: RouteEntry): string {
  const base = `${e.number ? e.number + ' ' : ''}${e.title}`
  return e.group === 'course' ? base : `Deep dive ${base}`
}

function RefList({ label, list, className }: { label: string; list: RouteEntry[]; className: string }) {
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

/** "Builds on" lists what the lesson truly needs; "Related" lists optional helpful pages. */
function Prereqs({ entry }: { entry: RouteEntry }) {
  return (
    <>
      <RefList label="Builds on:" list={prereqEntries(entry)} className="prereqs" />
      <RefList label="Related:" list={relatedEntries(entry)} className="prereqs related" />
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

function UsedInCv({ entry, advanced }: { entry: RouteEntry; advanced: boolean }) {
  const list = (entry.cv ?? []).filter((p) => p in CV_COURSE && (advanced || !CV_ADVANCED.has(p)))
  if (list.length === 0) return null
  return (
    <aside className="used-in used-in-cv" aria-label="Used in Pixels to Worlds">
      <h4>Used in Pixels to Worlds</h4>
      <p>The computer vision course leans on this page in:</p>
      <ul>
        {list.map((p) => (
          <li key={p}>
            <a href={cvHref(p)}>{CV_COURSE[p]}</a>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export function PageShell({ entry }: { entry: RouteEntry }) {
  const progress = useProgress()
  const done = !!progress.done[entry.path]
  const [advancedMode, setAdvancedMode] = useAdvancedMode()
  const [skim, setSkim] = useSkimMode()
  const { prev, next } = neighbours(entry.path, advancedMode)
  const adv = isAdvanced(entry)
  const parent = entry.parent ? findEntry(entry.parent) : undefined
  const Page = entry.Component

  useEffect(() => {
    progressStore.setLast(entry.path)
    const prevTitle = document.title
    document.title = `${entry.number ? entry.number + ' ' : ''}${entry.title} · Grids to Gradients`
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
              <p>This lesson is part of the optional advanced track. Advanced mode is off, so the track is hidden from the sidebar, search, previous and next links, and progress.</p>
              <button type="button" className="btn" onClick={() => setAdvancedMode(true)}>Turn on advanced mode</button>
            </div>
          )}
          <div className="eyebrow-row">
            <p className="eyebrow">{eyebrow(entry)}</p>
            {adv && <span className="adv-badge is-lg" title="Advanced track">Advanced</span>}
            {entry.minutes != null && <span className="minutes" title={READING_RULE}>≈ {entry.minutes} min</span>}
            <SkimToggle />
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
          {adv && parent && (
            <p className="follows">
              Follows lesson <Link to={parent.path}>{parent.number} {parent.title}</Link>
            </p>
          )}
          {entry.goal && <p className="goal">{entry.goal}</p>}
          <Prereqs entry={entry} />
          <div className="title-rule" aria-hidden="true" />
        </header>

        <KeyIdeasFold />
        {skim && (
          <div className="skim-notice" role="note">
            <p>Skim mode: showing headings, key ideas, figures and checks.</p>
            <button type="button" className="btn" onClick={() => setSkim(false)}>Show the full lesson</button>
          </div>
        )}
        <div className="prose" data-skim={skim ? 'on' : undefined}>
          <Suspense fallback={<p className="loading">Loading…</p>}>
            <Page />
          </Suspense>
        </div>

        <UsedIn entry={entry} advanced={advancedMode} />
        <UsedInCv entry={entry} advanced={advancedMode} />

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
        <div className="toc-stack">
          <MiniToc headings={entry.headings} />
          <KeyIdeasNav />
        </div>
      </aside>
    </div>
  )
}
