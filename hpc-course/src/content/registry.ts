import { entries as courseA } from './course-a'
import { entries as courseB } from './course-b'
import { entries as flash } from './flash'
import { entries as matmul } from './matmul'
import { entries as mindset } from './mindset'
import { GROUP_ORDER } from './areas'
import { readingMinutes } from './readingTime'
import type { Group, RouteEntry } from './types'

/** Every route, in global reading order: course 00-09, then mindset, matmul, flash. */
export const allEntries: RouteEntry[] = [...courseA, ...courseB, ...mindset, ...matmul, ...flash]
  .sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group) || a.order - b.order)
  .map((e) => ({ ...e, minutes: readingMinutes(e.path) }))

export const entriesByGroup = (g: Group): RouteEntry[] => allEntries.filter((e) => e.group === g)

const byPath = new Map(allEntries.map((e) => [e.path, e]))
export const findEntry = (path: string): RouteEntry | undefined => byPath.get(path)

const resolve = (paths: string[] | undefined): RouteEntry[] => (paths ?? []).map((p) => byPath.get(p)).filter((e): e is RouteEntry => !!e)

/** Pages a lesson truly needs, in manifest order. */
export const buildsOnEntries = (e: RouteEntry): RouteEntry[] => resolve(e.buildsOn)

/** Optional, helpful context, in manifest order. */
export const relatedEntries = (e: RouteEntry): RouteEntry[] => resolve(e.related)

export function neighbours(path: string): { prev?: RouteEntry; next?: RouteEntry; index: number } {
  const index = allEntries.findIndex((e) => e.path === path)
  return { prev: allEntries[index - 1], next: allEntries[index + 1], index }
}
