import { Link, useLocation } from 'react-router-dom'
import { useTrack } from './context'
import { isTrackPath, TRACK_BASE } from './trackRegistry'

/** Header switch "Ms. Snowman / Full". The URL decides which side is active. Hidden with no full lessons. */
export function TrackSwitch() {
  const track = useTrack()
  const { pathname } = useLocation()
  if (!track.hasFull) return null
  const inTrack = isTrackPath(pathname)
  const toFull = inTrack ? (track.deeperFor(pathname)[0]?.path ?? '/') : pathname
  const toTrack = inTrack ? pathname : (track.simplerFor(pathname)[0]?.path ?? TRACK_BASE)
  return (
    <nav className="track-switch" aria-label="Lesson list">
      <Link to={toTrack} aria-current={inTrack ? 'true' : undefined}>
        Ms. Snowman
      </Link>
      <Link to={toFull} aria-current={inTrack ? undefined : 'true'}>
        Full
      </Link>
    </nav>
  )
}
