import { Link } from 'react-router-dom'
import { AREAS, GROUP_ORDER, PARTS } from '../content/areas'
import { allEntries, entriesByGroup, findEntry } from '../content/registry'
import { HeroMotif } from './HeroMotif'
import { ProgressRing } from './ProgressRing'
import { countDone, useProgress } from './progress'

export function Home() {
  const progress = useProgress()
  const course = entriesByGroup('course')
  const total = countDone(progress, allEntries.map((e) => e.path))
  const last = progress.last ? findEntry(progress.last) : undefined
  const firstUndone = allEntries.find((e) => !progress.done[e.path])
  const target = last ?? course[0]

  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">{AREAS.course.kicker}</p>
        <h1>Pixels <span className="to">to</span> Worlds</h1>
        <p className="lede">
          {AREAS.course.blurb} Every page is currently an outline of what it will cover.
        </p>
        <div className="hero-cta">
          <Link to={target.path} className="cta">{last ? 'Continue reading' : 'Start with module 00'}</Link>
          <span className="hero-stat">
            <ProgressRing done={total.done} total={total.total} size={34} />
            <span>{total.done} of {total.total} pages done</span>
          </span>
        </div>
        <HeroMotif />
        <p className="motif-cap">one point, one ray, one pixel, one box</p>
      </section>

      <section className="continue" aria-label="Continue where you left off">
        <div>
          <p className="k">{last ? 'Continue where you left off' : 'Start here'}</p>
          <p className="ct">{target.number ? `${target.number} · ` : ''}{target.title}</p>
          {target.goal && <p className="cg">{target.goal}</p>}
        </div>
        <div className="continue-actions">
          <Link to={target.path} className="cta">{last ? 'Resume' : 'Begin'}</Link>
          {last && firstUndone && firstUndone.path !== last.path && (
            <Link to={firstUndone.path} className="ghost">Next unfinished: {firstUndone.number ? firstUndone.number + ' ' : ''}{firstUndone.short ?? firstUndone.title}</Link>
          )}
        </div>
      </section>

      <section aria-labelledby="map-h">
        <div className="sec-head">
          <h2 id="map-h">Course map</h2>
          <p>Twelve modules in three parts: foundations, learned perception, and the frontier. Each page is an outline for now.</p>
        </div>
        {PARTS.map(({ part, label }) => (
          <div key={part}>
            <div className="part-head">
              <span>Part {part}</span>
              <h3>{label}</h3>
            </div>
            <ol className="map">
              {course.filter((e) => e.part === part).map((e) => {
                const done = !!progress.done[e.path]
                return (
                  <li key={e.path}>
                    <Link to={e.path} className={done ? 'map-card is-done' : 'map-card'}>
                      <span className="mc-top">
                        <span className="mc-num">{e.number}</span>
                        {done ? <span className="mc-done">✓ done</span> : e.status === 'outline' && <span className="mc-outline">Outline</span>}
                      </span>
                      <strong>{e.title}</strong>
                      {e.chips?.[0] && <span className="chip">{e.chips[0]}</span>}
                      {e.goal && <span className="mc-goal">{e.goal}</span>}
                    </Link>
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </section>

      <section aria-labelledby="deep-h">
        <div className="sec-head">
          <h2 id="deep-h">Deep dives</h2>
          <p>Three case studies apply the course to real products: shelf counting, fall detection and food portion estimation. Each chapter links back to the modules it builds on.</p>
        </div>
        <div className="deep-grid">
          {GROUP_ORDER.filter((g) => g !== 'course').map((g) => {
            const area = AREAS[g]
            const items = entriesByGroup(g)
            const { done, total: n } = countDone(progress, items.map((i) => i.path))
            return (
              <Link key={g} to={area.base} className="deep-card">
                <span className="k">{area.kicker}</span>
                <strong>{area.label}</strong>
                <span className="d">{area.blurb}</span>
                <span className="bar" aria-hidden="true"><i style={{ width: `${n ? (100 * done) / n : 0}%` }} /></span>
                <span className="go">{done}/{n} chapters · Read →</span>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
