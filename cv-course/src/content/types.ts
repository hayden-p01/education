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
  prereqs?: string[] // route paths of pages to read first (fixed in the manifest)
  related?: string[] // advanced pages: optional, helpful context (never required; earlier pages only)
  background?: string[] // advanced pages: linear algebra topics worth knowing (optional reading, not yet linked)
  status?: 'outline' // set while the page is an outline (the advanced track); unset once written
  headings: Heading[] // h3s: search + mini TOC
  Component: LazyExoticComponent<ComponentType>
}
