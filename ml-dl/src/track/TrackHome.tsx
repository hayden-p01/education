import { Link } from 'react-router-dom'
import { useTrack } from './context'
import { useProgress } from './progress'

export function TrackHome() {
  const track = useTrack()
  const progress = useProgress(track.progress)
  const written = track.entries.filter((e) => e.Component)
  const last = written.find((e) => e.path === progress.last)
  const start = last ?? written[0]
  return (
    <div className="page">
      <article className="page-main track-home">
        <p className="eyebrow">Ms. Snowman</p>
        <h1>{track.config.courseName}</h1>
        {track.config.intro.map((p) => (
          <p key={p} className="track-lede">
            {p}
          </p>
        ))}
        {start && (
          <p className="track-start">
            <Link className="cta" to={start.path}>
              {last ? 'Continue' : 'Start'} with lesson {start.number}
            </Link>
          </p>
        )}
        <h2>The {track.entries.length} questions</h2>
        <ol className="track-list">
          {track.entries.map((e) => (
            <li key={e.path}>
              <Link to={e.path} className={e.Component ? 'track-card' : 'track-card is-soon'}>
                <span className="n">{e.number}</span>
                <span className="body">
                  <strong>{e.title}</strong>
                  <span>{e.idea}</span>
                  <span className="meta">
                    {e.Component ? (e.minutes != null ? `≈ ${e.minutes} min` : '') : 'Coming soon'}
                    {progress.done[e.path] ? ' · ✓ done' : ''}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </article>
    </div>
  )
}
