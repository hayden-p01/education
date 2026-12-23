// Estimated reading time per route, computed at build time from each page's source by
// scripts/readingTime.ts (prose at 200 words a minute, 2.5 minutes per interactive widget, 1 minute per code block).
import minutes from 'virtual:reading-times'

/** Estimated minutes for one sitting of the page at `path`, or undefined for routes without a lesson page. */
export const readingMinutes = (path: string): number | undefined => minutes[path]

/** Tooltip text that states the rule. */
export const READING_RULE = 'Estimated time: prose at 200 words a minute, plus 2.5 minutes per interactive widget and 1 minute per code block'
