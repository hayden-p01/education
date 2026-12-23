import { createContext, useContext } from 'react'
import type { Track } from './trackRegistry'

export const TrackContext = createContext<Track | null>(null)

export function useTrack(): Track {
  const t = useContext(TrackContext)
  if (!t) throw new Error('useTrack: wrap the app in <TrackContext.Provider value={track}>')
  return t
}
