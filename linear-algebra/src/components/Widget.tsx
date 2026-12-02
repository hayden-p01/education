import type { ReactNode, Ref } from 'react'

/** Framed interactive widget. Use the plain `.controls`, `.btn`, `.btnrow` and `.val` classes for inputs inside.
 *  Pass `ref` (e.g. `anim.ref`) to make an animated widget autoplay only while on screen. */
export function Widget({ title, children, ref, id }: { title?: ReactNode; children: ReactNode; ref?: Ref<HTMLElement>; id?: string }) {
  return (
    <div className="widget" data-widget={id ?? ''} id={id} ref={ref as Ref<HTMLDivElement>}>
      {title != null && <h4>{title}</h4>}
      {children}
    </div>
  )
}
