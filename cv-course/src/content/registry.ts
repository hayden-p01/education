import { entries as fall } from './fall'
import { entries as food } from './food'
import { entries as part1 } from './part1'
import { entries as part2 } from './part2'
import { entries as part3 } from './part3'
import { entries as shelf } from './shelf'
import { GROUP_ORDER } from './areas'
import type { Group, RouteEntry } from './types'

/** Every route, in global reading order: course 00-11, then shelf, fall, food. */
export const allEntries: RouteEntry[] = [...part1, ...part2, ...part3, ...shelf, ...fall, ...food].sort(
  (a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group) || a.order - b.order,
)

export const entriesByGroup = (g: Group): RouteEntry[] => allEntries.filter((e) => e.group === g)

const byPath = new Map(allEntries.map((e) => [e.path, e]))
export const findEntry = (path: string): RouteEntry | undefined => byPath.get(path)

export function neighbours(path: string): { prev?: RouteEntry; next?: RouteEntry; index: number } {
  const index = allEntries.findIndex((e) => e.path === path)
  return { prev: allEntries[index - 1], next: allEntries[index + 1], index }
}

/** Deep-dive chapters that list `path` as a prerequisite. Derived, never written by hand. */
export function usedIn(path: string): RouteEntry[] {
  return allEntries.filter((e) => e.group !== 'course' && (e.prereqs ?? []).includes(path))
}

/** Resolved prerequisite entries of a page, in manifest order. */
export function prereqEntries(entry: RouteEntry): RouteEntry[] {
  return (entry.prereqs ?? []).flatMap((p) => {
    const e = byPath.get(p)
    return e ? [e] : []
  })
}
