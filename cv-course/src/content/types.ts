import type { ComponentType, LazyExoticComponent } from 'react'

export type Group = 'course' | 'shelf' | 'fall' | 'food'

export type Heading = { id: string; text: string }

export type RouteEntry = {
  path: string // e.g. "/course/06-segmentation"
  group: Group
  order: number // ordering within the group
  number?: string // "06" or "K3" etc.
  title: string // sidebar + page title
  short?: string // sidebar label if shorter
  chips?: string[]
  goal?: string
  part?: 1 | 2 | 3 // course entries only
  track?: 'advanced' // optional advanced-mode page (group stays 'course')
  parent?: string // advanced pages: path of the core module this page follows
  prereqs?: string[] // required reading, shown as "Builds on": only what the page truly needs (earlier pages only)
  related?: string[] // optional, helpful context, shown as "Related (optional)" (never required; earlier pages only)
  background?: LaRef[] // advanced pages: lessons of the sibling Linear Algebra course worth knowing (optional reading)
  upgraded?: true // rebuilt in the new lesson format (runnable stepped code, named intuitions, key ideas); counted on the home page via scripts/lessonMeta.mjs
  status?: 'outline' // set while the page is an outline (the advanced track); unset once written
  minutes?: number // estimated reading time, computed at build time from the page source (see scripts/readingTime.ts); never written by hand
  headings: Heading[] // h3s: search + mini TOC
  Component: LazyExoticComponent<ComponentType>
}

/** A lesson of the sibling Linear Algebra course: its route there (see laRoutes.ts) and why it helps here. */
export type LaRef = { la: string; why?: string }
