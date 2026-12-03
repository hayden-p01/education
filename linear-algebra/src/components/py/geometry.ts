// Pure geometry for the small coordinate planes: auto-scaling, ticks and the oblique 3-D projection.

/** Round `x` up to a "nice" number (1, 2, 2.5, 5 times a power of ten). */
export function niceCeil(x: number): number {
  if (!(x > 0) || !Number.isFinite(x)) return 1
  const p = 10 ** Math.floor(Math.log10(x))
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= x - 1e-12) return m * p
  return 10 * p
}

/** Half-width R of a square plane [-R, R]^2 that holds every point, with room for labels. */
export function planeExtent(points: [number, number][], margin = 1.2): number {
  let m = 0
  for (const [x, y] of points) m = Math.max(m, Math.abs(x), Math.abs(y))
  return niceCeil(m * margin || 1)
}

/** Tick values on (0, R], about `count` of them. */
export function ticks(R: number, count = 4): number[] {
  const raw = R / count
  const step = niceCeil(raw)
  const out: number[] = []
  for (let v = step; v <= R + 1e-9; v += step) out.push(Math.round(v * 1e9) / 1e9)
  return out
}

/** Oblique projection: x points down-left (toward the viewer), y right, z up. Returns plane units, y down. */
export function project3(p: [number, number, number]): [number, number] {
  const [x, y, z] = p
  return [y - 0.5 * x, 0.35 * x - z]
}

/** Scale and offset that fit projected points inside a w by h box with padding. */
export function fit(points: [number, number][], w: number, h: number, pad: number): { s: number; ox: number; oy: number } {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (const [x, y] of points) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x)
    y0 = Math.min(y0, y); y1 = Math.max(y1, y)
  }
  const s = Math.min((w - 2 * pad) / Math.max(x1 - x0, 1e-9), (h - 2 * pad) / Math.max(y1 - y0, 1e-9))
  return { s, ox: pad + (w - 2 * pad - s * (x1 - x0)) / 2 - s * x0, oy: pad + (h - 2 * pad - s * (y1 - y0)) / 2 - s * y0 }
}

export type Label = { x: number; y: number; anchor: 'start' | 'middle' | 'end'; text: string }

/** Approximate box of a mono SVG label (11.5px font): [left, right, top, bottom]. */
function labelBox(l: Label, charW: number): [number, number, number, number] {
  const w = l.text.length * charW
  const left = l.anchor === 'start' ? l.x : l.anchor === 'end' ? l.x - w : l.x - w / 2
  return [left, left + w, l.y - 11, l.y + 2]
}

/**
 * Keep tip labels readable: clamp each label inside the drawing horizontally and nudge it down (or up, near the
 * bottom edge) until it no longer overlaps a label placed before it. Pure, so widgets and tests can share it.
 */
export function placeLabels(labels: Label[], width: number, height: number, charW = 7, step = 13): Label[] {
  const placed: Label[] = []
  const boxes: [number, number, number, number][] = []
  const overlaps = (b: [number, number, number, number]) => boxes.some((o) => b[0] < o[1] + 2 && b[1] > o[0] - 2 && b[2] < o[3] && b[3] > o[2])
  for (const l0 of labels) {
    const l = { ...l0 }
    let b = labelBox(l, charW)
    if (b[0] < 2) l.x += 2 - b[0]
    if (b[1] > width - 2) l.x -= b[1] - (width - 2)
    l.y = Math.min(Math.max(l.y, 13), height - 4)
    b = labelBox(l, charW)
    const dir = l.y > height - 40 ? -1 : 1
    for (let i = 0; i < 12 && overlaps(b); i++) {
      l.y = Math.min(Math.max(l.y + dir * step, 13), height - 4)
      b = labelBox(l, charW)
    }
    placed.push(l)
    boxes.push(b)
  }
  return placed
}
