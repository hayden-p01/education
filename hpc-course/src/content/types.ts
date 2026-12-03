import type { ComponentType, LazyExoticComponent } from 'react'

export type Group = 'course' | 'mindset' | 'matmul' | 'flash'

export type Heading = { id: string; text: string }

export type RouteEntry = {
  path: string // e.g. "/course/06-cuda"
  group: Group
  order: number // ordering within the group
  number?: string // "06" or "K3" etc.
  title: string // sidebar + page title
  short?: string // sidebar label if shorter
  chips?: string[]
  goal?: string
  buildsOn?: string[] // route paths this page truly needs; earlier pages only
  related?: string[] // optional, helpful context; earlier pages only, never also in buildsOn
  upgraded?: true // rebuilt in the new lesson format (runnable stepped code, named intuitions, key ideas); counted on the home page via scripts/lessonMeta.mjs
  minutes?: number // estimated reading time, computed at build time from the page source (see scripts/readingTime.ts); never written by hand
  headings: Heading[] // h3s: search + mini TOC
  Component: LazyExoticComponent<ComponentType>
}
