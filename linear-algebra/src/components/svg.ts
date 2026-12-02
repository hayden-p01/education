/**
 * Small SVG builders for porting the source pages' imperative drawing code.
 * They mirror the helpers in the original `initAnimations()`: S, R, T, L, wipe, defs.
 */
export const SVGNS = 'http://www.w3.org/2000/svg'

type Attrs = Record<string, string | number>

/** Create an SVG element, set attributes and optional text, append to `parent`. */
export function S(parent: Element, tag: string, cls?: string | null, attrs?: Attrs, text?: string | null): SVGElement {
  const e = document.createElementNS(SVGNS, tag)
  if (cls) e.setAttribute('class', cls)
  if (attrs) for (const k in attrs) e.setAttribute(k, String(attrs[k]))
  if (text != null) e.textContent = text
  parent.appendChild(e)
  return e as SVGElement
}
/** Rect: class, x, y, width, height, corner radius (default 3). */
export const R = (p: Element, cls: string, x: number, y: number, w: number, h: number, rx = 3) =>
  S(p, 'rect', cls, { x, y, width: w, height: h, rx })
/** Text with the base `.t` class plus extra classes. */
export const T = (p: Element, cls: string, x: number, y: number, s: string) => S(p, 'text', 't ' + cls, { x, y }, s)
/** Line; pass a marker id (from `defs`) to add an arrowhead. */
export function L(p: Element, cls: string, x1: number, y1: number, x2: number, y2: number, marker?: string) {
  const a: Attrs = { x1, y1, x2, y2 }
  if (marker) a['marker-end'] = `url(#${marker})`
  return S(p, 'line', cls, a)
}
/** Remove every child. */
export function wipe(svg: Element): void {
  while (svg.firstChild) svg.removeChild(svg.firstChild)
}
/** Add arrowhead markers: list of [id, pathClass] such as ["plm1", "ah-heat"]. Ids must be unique on the page. */
export function defs(svg: Element, list: [string, string][]): void {
  const d = S(svg, 'defs', null)
  for (const [id, cls] of list) {
    const mk = S(d, 'marker', null, { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' })
    S(mk, 'path', cls, { d: 'M0,0 L10,5 L0,10 z' })
  }
}
/** Restart a CSS animation class on an element. */
export function restart(el: Element, cls: string): void {
  el.classList.remove(cls)
  void el.getBoundingClientRect()
  el.classList.add(cls)
}
export const pct = (a: number, b: number): number => (b > 0 ? Math.round((100 * a) / b) : 0)
