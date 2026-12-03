import { Link } from 'react-router-dom'
import { AREAS, GROUP_ORDER } from '../content/areas'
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
        <h1>From SISD <span className="to">to</span> Silicon</h1>
        <p className="lede">
          {AREAS.course.blurb} Each module has the idea, a picture of the mechanism, runnable code (C++ first), a line-by-line walkthrough, and questions to check yourself.
        </p>
        <div className="hero-cta">
          <Link to={target.path} className="cta">{last ? 'Continue reading' : 'Start with module 00'}</Link>
          <span className="hero-stat">
            <ProgressRing done={total.done} total={total.total} size={34} />
            <span>{total.done} of {total.total} pages done</span>
          </span>
        </div>
        <HeroMotif />
        <p className="motif-cap">32 lanes, one instruction</p>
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
          <p>Ten modules, from one scalar core outward. Each level adds a new kind of parallelism.</p>
        </div>
        <ol className="map">
          {course.map((e) => {
            const done = !!progress.done[e.path]
            return (
              <li key={e.path}>
                <Link to={e.path} className={done ? 'map-card is-done' : 'map-card'}>
                  <span className="mc-top">
                    <span className="mc-num">{e.number}</span>
                    {done && <span className="mc-done">✓ done</span>}
                  </span>
                  <strong>{e.title}</strong>
                  {e.minutes != null && <span className="mc-min">≈ {e.minutes} min</span>}
                  {e.chips?.[0] && <span className="chip flynn">{e.chips[0]}</span>}
                  {e.goal && <span className="mc-goal">{e.goal}</span>}
                </Link>
              </li>
            )
          })}
        </ol>
      </section>

      <section aria-labelledby="deep-h">
        <div className="sec-head">
          <h2 id="deep-h">Deep dives</h2>
          <p>Three companion tracks go further on the parts that reward it most. Read them after modules 06 and 07, or jump in now.</p>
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
                <span className="go">{done}/{n} sections · Read →</span>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
