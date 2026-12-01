/** Pure receptive-field math for the module 04 widget (1D strip, "same" padding). */

export type ConvLayer = { k: number; s: number; d: number }

export type RfRow = {
  /** receptive field size r_l in input cells */
  r: number
  /** jump j_l: distance between neighbouring units, in input cells */
  j: number
  /** effective (dilated) kernel size (k - 1) d + 1 */
  kEff: number
  /** number of units in this layer's strip */
  n: number
  /** input coordinate of unit 0's center (can be fractional) */
  start: number
}

/** Recursion r_l = r_{l-1} + (k_l - 1) d_l j_{l-1}, j_l = j_{l-1} s_l. Row 0 is the input (r = 1, j = 1). */
export function receptiveRows(layers: ConvLayer[], inputSize: number): RfRow[] {
  const rows: RfRow[] = [{ r: 1, j: 1, kEff: 1, n: inputSize, start: 0 }]
  for (const { k, s, d } of layers) {
    const prev = rows[rows.length - 1]
    const kEff = (k - 1) * d + 1
    const pad = Math.floor(kEff / 2)
    const n = Math.max(1, Math.floor((prev.n + 2 * pad - kEff) / s) + 1)
    rows.push({
      r: prev.r + (k - 1) * d * prev.j,
      j: prev.j * s,
      kEff,
      n,
      start: prev.start + ((kEff - 1) / 2 - pad) * prev.j,
    })
  }
  return rows
}

/**
 * Walk back from output unit `u` of the last layer. Returns, for every layer 0..L, the inclusive index
 * interval of units it depends on. With `clip` false the intervals ignore the strip borders, so the
 * input interval has exactly r_L cells.
 */
export function dependencyIntervals(layers: ConvLayer[], rows: RfRow[], u: number, clip: boolean): [number, number][] {
  const L = layers.length
  const out: [number, number][] = new Array(L + 1)
  out[L] = [u, u]
  for (let l = L; l >= 1; l--) {
    const { s } = layers[l - 1]
    const { kEff } = rows[l]
    const pad = Math.floor(kEff / 2)
    const [a, b] = out[l]
    let lo = a * s - pad
    let hi = b * s - pad + kEff - 1
    if (clip) {
      lo = Math.max(0, lo)
      hi = Math.min(rows[l - 1].n - 1, hi)
    }
    out[l - 1] = [lo, hi]
  }
  return out
}
