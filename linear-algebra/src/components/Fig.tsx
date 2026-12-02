import type { ReactNode, Ref } from 'react'

export type FigProps = {
  caption?: ReactNode
  /** Make the svg at least 680px wide inside a horizontal scroller (default min is 560px). */
  wide?: boolean
  /** Controls row shown above the drawing (animated figures). */
  controls?: ReactNode
  /** Readout area shown under the drawing (animated figures). */
  readout?: ReactNode
  id?: string
  /** Pass `anim.ref` from useAnimation so the animation can autoplay while visible. */
  ref?: Ref<HTMLElement>
  children: ReactNode
}

export function Fig({ caption, wide, controls, readout, id, ref, children }: FigProps) {
  return (
    <figure className="fig" data-fig="" id={id} ref={ref}>
      {controls}
      <div className={wide ? 'fig-scroll wide' : 'fig-scroll'}>{children}</div>
      {readout}
      {caption != null && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
