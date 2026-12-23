import { Link } from 'react-router-dom'
import { ML_TERMS } from '../track/mlTerms'
import { useTrack } from '../track/context'
import { TRACK_BASE } from '../track/trackRegistry'

export function Glossary() {
  const track = useTrack()
  return (
    <div className="page">
      <article className="page-main glossary">
        <p className="eyebrow">Reference</p>
        <h1>Words</h1>
        <p>Every technical word used in the lessons, in plain language and in the order the lessons bring them in.</p>
        <dl>
          {ML_TERMS.map((w) => {
            const lesson = track.entries.find((e) => e.number === w.lesson)
            return (
              <div key={w.id} id={w.id} className="gl-entry">
                <dt>
                  {w.term}
                  {w.aka && <span className="gl-aka">engineers say “{w.aka}”</span>}
                </dt>
                <dd>
                  {w.def.charAt(0).toUpperCase() + w.def.slice(1)}.{' '}
                  <Link className="gl-where" to={lesson?.path ?? TRACK_BASE}>
                    Lesson {w.lesson}
                    {lesson && !lesson.Component ? ' (coming soon)' : ''}
                  </Link>
                </dd>
              </div>
            )
          })}
        </dl>
      </article>
    </div>
  )
}
