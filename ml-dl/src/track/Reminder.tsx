import { Link } from 'react-router-dom'
import { useTrack } from './context'
import { findMlRoute, mlHref, ML_PUBLISHED } from './mlRoutes'
import { sentenceCount } from './sentenceCount'
import type { Reminder as ReminderData } from './types'

/** The "reminder from an earlier lesson" box. The text always shows; a link shows only if its target exists. */
export function Reminder({ reminder, published = ML_PUBLISHED }: { reminder: ReminderData; published?: boolean }) {
  const track = useTrack()
  if (sentenceCount(reminder.text) > 2) throw new Error(`Reminder is longer than two sentences: ${reminder.text}`)
  const ml = published ? (reminder.ml ?? []).flatMap((p) => findMlRoute(p) ?? []) : []
  // A stub is not a target yet: the link appears once the lesson is written.
  const here = (reminder.here ?? []).flatMap((p) => track.find(p) ?? []).filter((e) => e.Component)
  return (
    <aside className="reminder" aria-label="Reminder from an earlier lesson">
      <p className="reminder-k">{reminder.ml ? 'From the machine learning lessons' : 'From earlier'}</p>
      <p>{reminder.text}</p>
      {(here.length > 0 || ml.length > 0) && (
        <p className="reminder-links">
          {here.map((e) => (
            <Link key={e.path} to={e.path}>
              Lesson {e.number}: {e.title}
            </Link>
          ))}
          {ml.map((r) => (
            <a key={r.path} href={mlHref(r.path)}>
              ML lesson {r.number}: {r.title}
            </a>
          ))}
        </p>
      )}
    </aside>
  )
}
