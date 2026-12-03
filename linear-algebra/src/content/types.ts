import type { ComponentType, LazyExoticComponent } from 'react'

export type Group = 'course' | 'deep'

export type Heading = { id: string; text: string }

export type RouteEntry = {
  path: string // e.g. "/course/02-matrix-as-function"
  group: Group
  order: number // ordering within the group
  number?: string // "02", "05A" or "02T" for core lessons, "A1" for advanced lessons, "D1" for deep dives
  title: string // sidebar + page title
  short?: string // sidebar label if shorter
  chips?: string[]
  goal?: string
  part?: 1 | 2 | 3 | 4 // course entries only
  track?: 'advanced' // optional advanced-track lesson (group stays 'course'); hidden unless advanced mode is on
  parent?: string // advanced lessons: path of the core lesson this one follows
  prereqs?: string[] // "Builds on": route paths a lesson truly needs, read first
  related?: string[] // "Related": optional helpful pages, earlier or later
  minutes?: number // estimated reading time, computed at build time from the page source (see scripts/readingTime.ts); never written by hand
  /** Pixels to Worlds (cv-course) routes that rely on this page, e.g. "/course/01-image-formation". See cvCourse.ts. */
  cv?: string[]
  upgraded?: true // rebuilt in the new lesson format (runnable stepped code, named intuitions, key ideas); counted on the home page via scripts/lessonMeta.mjs
  status?: 'outline' // set while the page is an outline stub
  headings: Heading[] // h3s: search + mini TOC
  Component: LazyExoticComponent<ComponentType>
}
