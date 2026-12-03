import { Link } from 'react-router-dom'
import { AREAS, GROUP_ORDER, PARTS } from '../content/areas'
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
  const total = countDone(progress, visible.map((e) => e.path))
  const lastEntry = progress.last ? findEntry(progress.last) : undefined
  const last = lastEntry && visible.includes(lastEntry) ? lastEntry : undefined
  const firstUndone = visible.find((e) => !progress.done[e.path])
  const target = last ?? course[0]

  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">{AREAS.course.kicker}</p>
        <h1>Pixels <span className="to">to</span> Worlds</h1>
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
          <p>Twelve modules in twenty lessons of one sitting each, in three parts: foundations, learned perception, and the frontier. Modules 01 to 08 come in two parts, such as 02.1 and 02.2.{advancedMode ? ' Advanced lessons sit after the lesson they build on.' : ''}</p>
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
            An optional track of thirteen lessons that go one level deeper, modeled on MIT 6.8300 Advances in Computer Vision. Each lesson covers the main intuitions and only the math an engineer needs, and ends with what it changes in practice, with a guide to reading one key paper. The track is off by default, and the core course works the same without it.
          </p>
        </div>
        <button type="button" className={advancedMode ? 'btn adv-toggle is-on' : 'btn adv-toggle'} aria-pressed={advancedMode} onClick={() => setAdvancedMode(!advancedMode)}>
          {advancedMode ? 'Advanced mode is on. Turn it off' : 'Advanced mode is off. Turn it on'}
        </button>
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
