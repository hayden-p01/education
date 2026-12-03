import type { Intuition } from '../content/intuitions/types'

const CH = 6.6 // generous average glyph width at 12px, so labels never clip
export const LINE = 15
export const PAD_X = 12
export const PAD_Y = 8
const COL_GAP = 84
const ROW_GAP = 18
const TOP = 30
const MARGIN = 14

function wrap(name: string, max = 20): string[] {
  const lines: string[] = []
  let cur = ''
  for (const w of name.split(' ')) {
    if (cur && (cur + ' ' + w).length > max) {
      lines.push(cur)
      cur = w
    } else cur = cur ? cur + ' ' + w : w
  }
  if (cur) lines.push(cur)
  return lines
}

export type Node = { x: Intuition; col: number; lines: string[]; w: number; h: number; px: number; py: number }

/** Lay the intuitions out in columns by lesson; edges run from what an idea builds on to the idea. */
export function layoutMap(list: Intuition[]) {
  const lessons = [...new Set(list.map((x) => x.lesson))]
  const nodes = new Map<string, Node>()
  for (const x of list) {
    const lines = wrap(x.name)
    const w = Math.ceil(Math.max(...lines.map((l) => l.length)) * CH) + PAD_X * 2
    nodes.set(x.id, { x, col: lessons.indexOf(x.lesson), lines, w, h: lines.length * LINE + PAD_Y * 2, px: 0, py: 0 })
  }
  const colW = lessons.map((_, c) => Math.max(0, ...[...nodes.values()].filter((n) => n.col === c).map((n) => n.w)))
  const colX: number[] = []
  let x0 = MARGIN
  colW.forEach((w, c) => {
    colX[c] = x0
    x0 += w + COL_GAP
  })
  let bottom = TOP
  lessons.forEach((_, c) => {
    let y = TOP
    for (const n of [...nodes.values()].filter((m) => m.col === c)) {
      n.px = colX[c]
      n.py = y
      y += n.h + ROW_GAP
    }
    bottom = Math.max(bottom, y - ROW_GAP)
  })
  const width = Math.max(x0 - COL_GAP + MARGIN, 2 * MARGIN + 40)
  return { lessons, nodes, colX, colW, width, height: bottom + MARGIN }
}

export type Edge = { from: string; to: string }
export type Route = Edge & { d: string }

/**
 * Edges drawn in the default view: only those that can be routed through empty space.
 * Adjacent columns run as a curve in the gutter; same-column neighbours get a short straight link in the row gap.
 * Every other edge (skipping a column, or between non-neighbours in a column) is left to the hover/select view.
 */
export function routeEdges(g: ReturnType<typeof layoutMap>, edges: Edge[]): Route[] {
  const out: Route[] = []
  const slot = (key: string, side: 'out' | 'in', k: number) => {
    const list = edges
      .filter((e) => (side === 'out' ? e.from : e.to) === key)
      .filter((e) => drawable(g, e))
      .sort((p, q) => {
        const a = g.nodes.get(side === 'out' ? p.to : p.from)!
        const b = g.nodes.get(side === 'out' ? q.to : q.from)!
        return a.py - b.py
      })
    return { i: list.findIndex((e) => e === edges[k]), n: list.length }
  }
  edges.forEach((e, k) => {
    if (!drawable(g, e)) return
    const a = g.nodes.get(e.from)!
    const b = g.nodes.get(e.to)!
    if (a.col === b.col) {
      const down = b.py > a.py
      const x = a.px + Math.min(a.w, b.w) / 2
      const y1 = down ? a.py + a.h : a.py
      const y2 = down ? b.py : b.py + b.h
      out.push({ ...e, d: `M${x} ${y1}L${x} ${y2}` })
      return
    }
    const o = slot(e.from, 'out', k)
    const t = slot(e.to, 'in', k)
    const y1 = a.py + (a.h * (o.i + 1)) / (o.n + 1)
    const y2 = b.py + (b.h * (t.i + 1)) / (t.n + 1)
    const x1 = a.px + a.w
    const x2 = b.px
    const mid = (x1 + x2) / 2
    out.push({ ...e, d: `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}` })
  })
  return out
}

function drawable(g: ReturnType<typeof layoutMap>, e: Edge): boolean {
  const a = g.nodes.get(e.from)
  const b = g.nodes.get(e.to)
  if (!a || !b) return false
  if (a.col === b.col) {
    const col = [...g.nodes.values()].filter((n) => n.col === a.col).sort((p, q) => p.py - q.py)
    return Math.abs(col.indexOf(a) - col.indexOf(b)) === 1
  }
  return Math.abs(a.col - b.col) === 1 && b.col > a.col
}

/** Transitive ancestors (what it builds on) and descendants (what is built on it) of an idea. */
export function relatives(edges: Edge[], id: string) {
  const walk = (dir: 'up' | 'down') => {
    const seen = new Set<string>()
    const stack = [id]
    while (stack.length) {
      const cur = stack.pop()!
      for (const e of edges) {
        const [from, next] = dir === 'up' ? [e.to, e.from] : [e.from, e.to]
        if (from === cur && !seen.has(next)) {
          seen.add(next)
          stack.push(next)
        }
      }
    }
    return seen
  }
  return { up: walk('up'), down: walk('down') }
}
