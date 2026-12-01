import { useId } from 'react'

/** A page-unique id prefix that is safe inside `url(#...)` references. Use for SVG marker ids. */
export function useUid(): string {
  return 'u' + useId().replace(/[^a-zA-Z0-9]/g, '')
}
