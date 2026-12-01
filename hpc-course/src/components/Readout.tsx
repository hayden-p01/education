import type { ReactNode, Ref } from 'react'

/** Monospace readout box. For animations pass a ref and give it to useAnimation({ readout }). */
export function Readout({ ref, children, live }: { ref?: Ref<HTMLDivElement>; children?: ReactNode; live?: boolean }) {
  return (
    <div className="readout" ref={ref} aria-live={live ? 'polite' : 'off'}>
      {children}
    </div>
  )
}
