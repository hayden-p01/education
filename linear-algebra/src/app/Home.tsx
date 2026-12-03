import { Link } from 'react-router-dom'
import { AREAS, PARTS } from '../content/areas'
import { entriesByGroup, findEntry, visibleEntries } from '../content/registry'
import { useAdvancedMode } from './advancedMode'
import { HeroMotif } from './HeroMotif'
import { ProgressRing } from './ProgressRing'
import { countDone, useProgress } from './progress'

export function Home() {
  const progress = useProgress()
  const [advancedMode, setAdvancedMode] = useAdvancedMode()
  const visible = visibleEntries(advancedMode)
  const course = entriesByGroup('course', advancedMode)
  const deep = entriesByGroup('deep')
  const total = countDone(progress, visible.map((e) => e.path))
  const lastEntry = progress.last ? findEntry(progress.last) : undefined
  const last = lastEntry && visible.includes(lastEntry) ? lastEntry : undefined
  const firstUndone = visible.find((e) => !progress.done[e.path])
  const target = last ?? course[0]

  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">{AREAS.course.kicker}</p>
        <h1>Grids <span className="to">to</span> Gradients</h1>
        <p className="lede">
          {AREAS.course.blurb}
        </p>
        <div className="hero-cta">
          <Link to={target.path} className="cta">{last ? 'Continue reading' : 'Start with lesson 00'}</Link>
          <span className="hero-stat">
            <ProgressRing done={total.done} total={total.total} size={34} />
            <span>{total.done} of {total.total} pages done</span>
          </span>
        </div>
        <HeroMotif />
        <p className="motif-cap">one grid, two arrows, every linear map</p>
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
          <p>Twenty-four short lessons in four parts, each one sitting of 20 to 30 minutes: what a matrix is (and how arrays hold it in code), length and best fits, the structure inside a matrix, and calculus meeting linear algebra. Every lesson works one small example by hand, then checks it in NumPy.{advancedMode ? ' Advanced lessons sit after the lesson they build on.' : ''}</p>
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
                const adv = e.track === 'advanced'
                return (
                  <li key={e.path}>
                    <Link to={e.path} className={`map-card${done ? ' is-done' : ''}${adv ? ' is-adv' : ''}`}>
                      <span className="mc-top">
                        <span className="mc-num">{e.number}</span>
                        {adv && <span className="adv-badge">Advanced</span>}
                        {done ? <span className="mc-done">✓ done</span> : e.status === 'outline' && <span className="mc-outline">Outline</span>}
                      </span>
                      <strong>{e.title}</strong>
                      {e.minutes != null && <span className="mc-min">≈ {e.minutes} min</span>}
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

      <section aria-labelledby="adv-h" className="adv-explainer">
        <div className="sec-head">
          <h2 id="adv-h">Advanced track</h2>
          <p>
            An optional track of eight lessons for the linear algebra behind research code: random projections, why the spectral theorem and the SVD hold, matrix norms, randomized SVD, Kronecker products, Lie groups for rotations, sparse solvers and Krylov methods. The track is off by default, and the core course works the same without it.
          </p>
        </div>
        <button type="button" className={advancedMode ? 'btn adv-toggle is-on' : 'btn adv-toggle'} aria-pressed={advancedMode} onClick={() => setAdvancedMode(!advancedMode)}>
          {advancedMode ? 'Advanced mode is on. Turn it off' : 'Advanced mode is off. Turn it on'}
        </button>
      </section>

      <section aria-labelledby="deep-h">
        <div className="sec-head">
          <h2 id="deep-h">Deep dives</h2>
          <p>Three bridges take one object apart with the whole toolkit: the camera matrix, the Fourier basis and a neural network.</p>
        </div>
        <div className="deep-grid">
          {deep.map((e) => {
            const done = !!progress.done[e.path]
            return (
              <Link key={e.path} to={e.path} className="deep-card">
                <span className="k">Deep dive {e.number}{done ? ' · ✓ done' : ''}</span>
                <strong>{e.title}</strong>
                {e.minutes != null && <span className="mc-min">≈ {e.minutes} min</span>}
                {e.goal && <span className="d">{e.goal}</span>}
                {e.chips && (
                  <span className="deep-chips">
                    {e.chips.slice(0, 3).map((c) => (
                      <span key={c} className="chip">{c}</span>
                    ))}
                  </span>
                )}
                <span className="go">Read →</span>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
