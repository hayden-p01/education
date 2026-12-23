// The portable Ms. Snowman track. Nothing in src/track imports a course's registry or content:
// each course builds a track from its own lists with makeTrack() and hands it to <TrackProvider>.
import type { ComponentType, LazyExoticComponent } from 'react'

export type Heading = { id: string; text: string }

/** A reminder of an earlier lesson: at most two sentences, plus links to the lessons it comes from. */
export type Reminder =
  | { text: string; ml: string[]; here?: never } // lessons of the machine learning track (cross-app links)
  | { text: string; here: string[]; ml?: never } // earlier lessons of this track

export type TrackEntry = {
  path: string // e.g. "/snowman/03-drawing-the-line"
  number: string // "03"
  title: string // the lesson's question
  /** The one idea, in a sentence. Shown on the track home and on lessons that are not written yet. */
  idea: string
  headings: Heading[]
  /** Earlier lessons of this track that this one builds on. */
  prereqs?: string[]
  /** Routes of full lessons to "Go deeper" into. A link shows only once that lesson exists. */
  deeper: string[]
  reminder?: Reminder
  /** Estimated minutes, computed at build time; never written by hand. */
  minutes?: number
  /** Absent while the lesson is a stub ("coming soon"). */
  Component?: ComponentType | LazyExoticComponent<ComponentType>
}

/** A lesson of the full course, as far as the track needs to know it. */
export type FullRef = { path: string; number?: string; title: string }

export type TrackConfig = {
  /** localStorage key for the track's progress, starting with the course slug. */
  progressKey: string
  courseName: string
  /** One or two paragraphs for the track home. */
  intro: string[]
}
