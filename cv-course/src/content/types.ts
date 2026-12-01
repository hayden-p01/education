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
  prereqs?: string[] // route paths of pages to read first (fixed in the manifest)
  status?: 'outline' // set while the page is an outline stub
  headings: Heading[] // h3s: search + mini TOC
  Component: LazyExoticComponent<ComponentType>
}
