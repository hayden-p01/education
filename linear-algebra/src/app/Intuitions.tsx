import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { INTUITIONS, intuitionById, type Intuition } from '../content/intuitions'
import { findEntry } from '../content/registry'
import { LINE, layoutMap, PAD_X, PAD_Y, relatives, routeEdges } from './ideaMapLayout'

function lessonLabel(route: string): string {
  const e = findEntry(route)
  if (!e) return route
  return e.number ? `Lesson ${e.number} ${e.title}` : e.title
}

function lessonNumber(route: string): string {
  const e = findEntry(route)
  return e?.number ? `lesson ${e.number}` : 'the lesson'
}

function IdeaMap({ list }: { list: Intuition[] }) {
  const navigate = useNavigate()
  const g = useMemo(() => layoutMap(list), [list])
  const edges = useMemo(() => list.flatMap((to) => (to.builds ?? []).map((from) => ({ from, to: to.id }))), [list])
  const routes = useMemo(() => routeEdges(g, edges), [g, edges])
  const [pinned, setPinned] = useState<string | null>(null)
  const [peek, setPeek] = useState<string | null>(null)
  const active = peek ?? pinned
  const rel = useMemo(() => (active ? relatives(edges, active) : null), [active, edges])
  const inFocus = (id: string) => !rel || id === active || rel.up.has(id) || rel.down.has(id)
  const name = (id: string) => intuitionById.get(id)?.name ?? id
  const chip = (id: string) => (
    <button key={id} type="button" className="map-chip" onClick={() => setPinned(id)}>
      {name(id)}
    </button>
  )
  const hidden = edges.length - routes.length
  return (
    <div className="idea-map-wrap">
      <div
        className="idea-map"
        role="region"
        aria-label="Map of intuitions, which builds on which"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setPinned(null)
            setPeek(null)
          }
        }}
      >
        <svg viewBox={`0 0 ${g.width} ${g.height}`} width={g.width} height={g.height} className="idea-map-svg" style={{ width: '100%', minWidth: Math.min(g.width, 520), maxWidth: g.width }} role="group" aria-label="Intuitions map" data-active={active ?? undefined}>
          <defs>
            <marker id="idea-arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 1L10 5L0 9Z" className="map-arrow" />
            </marker>
          </defs>
          {g.lessons.map((l, c) => (
            <text key={l} x={g.colX[c]} y={16} className="map-col">
              {`Lesson ${findEntry(l)?.number ?? ''}`}
            </text>
          ))}
          {routes.map(({ from, to, d }) => {
            const on = !!rel && inFocus(from) && inFocus(to)
            return <path key={`${from}>${to}`} d={d} className={`map-edge${on ? ' is-hi' : rel ? ' is-dim' : ''}`} markerEnd="url(#idea-arrow)" data-from={from} data-to={to} />
          })}
          {[...g.nodes.values()].map((n) => {
            const id = n.x.id
            const cls = `map-node${id === active ? ' is-active' : rel && rel.up.has(id) ? ' is-up' : rel && rel.down.has(id) ? ' is-down' : rel ? ' is-dim' : ''}`
            return (
              <a
                key={id}
                href={`#${id}`}
                className={cls}
                aria-label={n.x.name}
                onMouseEnter={() => setPeek(id)}
                onMouseLeave={() => setPeek(null)}
                onFocus={() => setPeek(id)}
                onBlur={() => setPeek(null)}
                onClick={(e) => {
                  e.preventDefault()
                  setPinned((p) => (p === id ? null : id))
                }}
              >
                <rect x={n.px} y={n.py} width={n.w} height={n.h} rx={8} />
                {n.lines.map((l, i) => (
                  <text key={i} x={n.px + PAD_X} y={n.py + PAD_Y + LINE * (i + 0.78)}>
                    {l}
                  </text>
                ))}
              </a>
            )
          })}
        </svg>
      </div>
      <div className="map-detail" aria-live="polite">
        {active ? (
          <>
            <p className="map-detail-title">
              <b>{name(active)}</b>
              {' · '}
              <a
                href={`#${active}`}
                onClick={(e) => {
                  e.preventDefault()
                  navigate({ hash: active })
                }}
              >
                Go to its card
              </a>
              {pinned === active && (
                <>
                  {' · '}
                  <button type="button" className="map-chip map-clear" onClick={() => setPinned(null)}>
                    Clear
                  </button>
                </>
              )}
            </p>
            <p>
              <span className="map-lab">Builds on</span> {rel && rel.up.size > 0 ? [...rel.up].map(chip) : <i>nothing, a starting idea</i>}
            </p>
            <p>
              <span className="map-lab">Leads to</span> {rel && rel.down.size > 0 ? [...rel.down].map(chip) : <i>nothing yet</i>}
            </p>
          </>
        ) : (
          <p className="map-hint">
            Hover, focus or tap an idea to light up everything it builds on and everything built on it. Arrows run from an idea to what builds on it{hidden > 0 ? `; ${hidden} longer links show only when an idea is selected` : ''}.
          </p>
        )}
      </div>
    </div>
  )
}

function Card({ x }: { x: Intuition }) {
  const Picture = x.Picture
  const builds = (x.builds ?? []).map((id) => intuitionById.get(id)).filter((b): b is Intuition => !!b)
  const leads = INTUITIONS.filter((y) => y.builds?.includes(x.id))
  return (
    <article className="idea-card" id={x.id}>
      {Picture && (
        <div className="idea-pic">
          <Picture />
        </div>
      )}
      <div className="idea-text">
        <h3>{x.name}</h3>
        <p>{x.summary}</p>
        {builds.length > 0 && (
          <p className="idea-builds">
            <b>Builds on:</b>{' '}
            {builds.map((b, i) => (
              <span key={b.id}>
                {i > 0 && ', '}
                <Link to={{ hash: b.id }} replace>
                  {b.name}
                </Link>
              </span>
            ))}
          </p>
        )}
        {leads.length > 0 && (
          <p className="idea-builds">
            <b>Leads to:</b>{' '}
            {leads.map((b, i) => (
              <span key={b.id}>
                {i > 0 && ', '}
                <Link to={{ hash: b.id }} replace>
                  {b.name}
                </Link>
              </span>
            ))}
          </p>
        )}
        <p className="idea-read">
          <Link to={`${x.lesson}#idea-${x.id}`}>Read it in {lessonNumber(x.lesson)}</Link>
        </p>
      </div>
    </article>
  )
}

export function Intuitions() {
  useEffect(() => {
    const prev = document.title
    document.title = 'Intuitions · Grids to Gradients'
    return () => {
      document.title = prev
    }
  }, [])
  const groups = useMemo(() => {
    const lessons = [...new Set(INTUITIONS.map((x) => x.lesson))]
    return lessons.map((l) => ({ lesson: l, list: INTUITIONS.filter((x) => x.lesson === l) }))
  }, [])
  return (
    <div className="page">
      <article className="page-main intuitions">
        <p className="eyebrow">Reference</p>
        <h1>Intuitions</h1>
        <p className="lede">
          The named mental models the course builds, one card each, with a picture and a link back to the lesson that grows it. In the map, an arrow runs from an idea to the ideas built on it; select an idea to see its full family.
        </p>
        {INTUITIONS.length === 0 ? (
          <p>No intuitions are named yet.</p>
        ) : (
          <>
            <IdeaMap list={INTUITIONS} />
            {groups.map(({ lesson, list }) => (
              <section key={lesson} className="idea-group" aria-label={lessonLabel(lesson)}>
                <h2>
                  <Link to={lesson}>{lessonLabel(lesson)}</Link>
                </h2>
                {list.map((x) => (
                  <Card key={x.id} x={x} />
                ))}
              </section>
            ))}
          </>
        )}
      </article>
    </div>
  )
}
