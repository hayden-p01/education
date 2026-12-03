import { entries as adv1 } from './adv1'
import { entries as adv2 } from './adv2'
import { entries as deep } from './deep'
import { entries as part1 } from './part1'
import { entries as part2 } from './part2'
import { entries as part3 } from './part3'
import { entries as part4 } from './part4'
import { entries as tensors } from './tensors'
import { GROUP_ORDER } from './areas'
import { readingMinutes } from './readingTime'
import type { Group, RouteEntry } from './types'

/** Every route, in global reading order: course lessons (advanced lessons interleaved by fractional order), then deep dives. */
export const allEntries: RouteEntry[] = [...part1, ...tensors, ...part2, ...part3, ...part4, ...adv1, ...adv2, ...deep]
  .sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group) || a.order - b.order)
  .map((e) => ({ ...e, minutes: readingMinutes(e.path) }))

export const isAdvanced = (e: RouteEntry): boolean => e.track === 'advanced'

const byPath = new Map(allEntries.map((e) => [e.path, e]))
export const findEntry = (path: string): RouteEntry | undefined => byPath.get(path)

/** Entries shown for a mode. With advanced off, advanced lessons are hidden except `currentPath`. */
export function visibleEntries(advanced: boolean, currentPath?: string): RouteEntry[] {
  return advanced ? allEntries : allEntries.filter((e) => !isAdvanced(e) || e.path === currentPath)
}

export const entriesByGroup = (g: Group, advanced = false): RouteEntry[] =>
  allEntries.filter((e) => e.group === g && (advanced || !isAdvanced(e)))

export function neighbours(path: string, advanced = false): { prev?: RouteEntry; next?: RouteEntry; index: number } {
  const list = visibleEntries(advanced, path)
  const index = list.findIndex((e) => e.path === path)
  return { prev: list[index - 1], next: list[index + 1], index }
}

/**
 * Pages that list `path` as a prerequisite, derived and never written by hand: deep dives,
 * plus advanced lessons when the mode is on or the page at `path` is itself advanced.
 */
export function usedIn(path: string, advanced = false): RouteEntry[] {
  const target = byPath.get(path)
  const withAdvanced = advanced || (!!target && isAdvanced(target))
  return allEntries.filter(
    (e) => (e.prereqs ?? []).includes(path) && (isAdvanced(e) ? withAdvanced : e.group !== 'course'),
  )
}

/** Resolved prerequisite ("Builds on") entries of a page, in manifest order. */
export function prereqEntries(entry: RouteEntry): RouteEntry[] {
  return resolve(entry.prereqs)
}

/** Resolved optional "Related" entries of a page. */
export function relatedEntries(entry: RouteEntry): RouteEntry[] {
  return resolve(entry.related)
}

function resolve(paths: string[] | undefined): RouteEntry[] {
  return (paths ?? []).flatMap((p) => {
    const e = byPath.get(p)
    return e ? [e] : []
  })
}
