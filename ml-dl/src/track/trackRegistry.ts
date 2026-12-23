import { createProgressStore, type ProgressStore } from './progress'
import type { FullRef, TrackConfig, TrackEntry } from './types'

export const TRACK_BASE = '/snowman'

export const isTrackPath = (path: string): boolean => path === TRACK_BASE || path.startsWith(TRACK_BASE + '/')

export type Track = {
  config: TrackConfig
  entries: TrackEntry[]
  progress: ProgressStore
  /** False while the course has no full lessons: the switch and all cross-links stay hidden. */
  hasFull: boolean
  find: (path: string) => TrackEntry | undefined
  neighbours: (path: string) => { prev?: TrackEntry; next?: TrackEntry }
  /** Full lessons a track lesson leads into, limited to those that exist. */
  deeperFor: (path: string) => FullRef[]
  /** Written track lessons that lead into a full lesson ("Simpler version"). */
  simplerFor: (fullPath: string) => TrackEntry[]
}

export function makeTrack(config: TrackConfig, entries: TrackEntry[], full: FullRef[] = []): Track {
  const byPath = new Map(entries.map((e) => [e.path, e]))
  const fullByPath = new Map(full.map((e) => [e.path, e]))
  return {
    config,
    entries,
    progress: createProgressStore(config.progressKey),
    hasFull: full.length > 0,
    find: (path) => byPath.get(path),
    neighbours(path) {
      const i = entries.findIndex((e) => e.path === path)
      return i < 0 ? {} : { prev: entries[i - 1], next: entries[i + 1] }
    },
    deeperFor: (path) =>
      (byPath.get(path)?.deeper ?? []).flatMap((p) => {
        const f = fullByPath.get(p)
        return f ? [f] : []
      }),
    simplerFor: (fullPath) => (fullByPath.has(fullPath) ? entries.filter((e) => e.Component && e.deeper.includes(fullPath)) : []),
  }
}
