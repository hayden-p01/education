import { useLayoutEffect, type RefObject } from 'react'
import { SVGNS } from '../../../components/svg'

/** Detached SVG element builder (the source's `el` helper). */
export function el(tag: string, attrs: Record<string, string | number>, text?: string | null): SVGElement {
  const e = document.createElementNS(SVGNS, tag)
  for (const k in attrs) e.setAttribute(k, String(attrs[k]))
  if (text != null) e.textContent = text
  return e as SVGElement
}

export const fmt = (n: number): string => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')

/** Write trusted HTML (own markup) into a readout element after every render where it changed. */
export function useReadoutHtml(ref: RefObject<HTMLDivElement | null>, html: string): void {
  useLayoutEffect(() => {
    if (ref.current) ref.current.innerHTML = html
  }, [ref, html])
}
