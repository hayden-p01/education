import { Suspense, useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTrack } from './context'
import { DeeperLinks } from './DeeperLinks'
import { useProgress } from './progress'
import { Reminder } from './Reminder'
import { TRACK_BASE } from './trackRegistry'
import type { TrackEntry } from './types'

/** The frame around one track lesson. `aside` is the host's table of contents. */
export function TrackPage({ entry, aside }: { entry: TrackEntry; aside?: ReactNode }) {
  const track = useTrack()
  const progress = useProgress(track.progress)
  const done = !!progress.done[entry.path]
  const { prev, next } = track.neighbours(entry.path)
  const Page = entry.Component

  useEffect(() => {
    if (entry.Component) track.progress.setLast(entry.path)
    const before = document.title
    document.title = `${entry.number} ${entry.title} · ${track.config.courseName}`
    return () => {
      document.title = before
    }
  }, [entry, track])

  return (
    <div className="page">
      <article className="page-main">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to={TRACK_BASE}>Ms. Snowman</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Lesson {entry.number}</span>
        </nav>
        <header className="title-block">
          <div className="eyebrow-row">
            <p className="eyebrow">Lesson {entry.number}</p>
            {Page && entry.minutes != null && <span className="minutes">≈ {entry.minutes} min</span>}
          </div>
          <h1>{entry.title}</h1>
          <div className="title-rule" aria-hidden="true" />
        </header>

        {entry.reminder && <Reminder reminder={entry.reminder} />}

        {Page ? (
          <div className="prose">
            <Suspense fallback={<p className="loading">Loading…</p>}>
              <Page />
            </Suspense>
          </div>
        ) : (
          <div className="soon">
            <p className="soon-k">The one idea</p>
            <p className="soon-idea">{entry.idea}</p>
            <p>
              <span className="soon-tag">Coming soon</span> This lesson is not written yet.
            </p>
          </div>
        )}

        {Page && <DeeperLinks path={entry.path} />}

        {Page && (
          <div className="done-row">
            <button type="button" className={done ? 'done-btn is-done' : 'done-btn'} aria-pressed={done} onClick={() => track.progress.toggleDone(entry.path)}>
              <span className="box" aria-hidden="true">{done ? '✓' : ''}</span>
              {done ? 'Marked as done' : 'Mark as done'}
            </button>
          </div>
        )}

        <nav className="pager" aria-label="Previous and next">
          {prev ? (
            <Link to={prev.path} className="pager-link prev" rel="prev">
              <span className="dir">← Previous</span>
              <span className="ttl">{prev.number} {prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={next.path} className="pager-link next" rel="next">
              <span className="dir">Next →</span>
              <span className="ttl">{next.number} {next.title}</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
      {aside && <aside className="page-toc">{aside}</aside>}
    </div>
  )
}
