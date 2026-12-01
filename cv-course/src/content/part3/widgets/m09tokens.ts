export type Strategy = 'resize' | 'tiles' | 'native'

export type TokenInput = {
  W: number
  H: number
  patch: number
  merge: number
  strategy: Strategy
  /** side of the fixed resize or of one tile, in pixels */
  side: number
  /** tile cap for the tiling strategy */
  maxTiles: number
  /** pixel cap for native dynamic resolution */
  maxPixels: number
}

export type TokenResult = {
  tiles: number
  gridCols: number
  gridRows: number
  thumbnail: boolean
  /** processed image size actually fed to the encoder (native: one image; others: per tile) */
  procW: number
  procH: number
  tokensPerTile: number
  tokens: number
}

/** Pick the (cols, rows) grid with cols*rows <= maxTiles whose aspect ratio is closest to the image. */
export function bestGrid(W: number, H: number, maxTiles: number): { cols: number; rows: number } {
  const ar = W / H
  let best = { cols: 1, rows: 1 }
  let bestD = Infinity
  for (let c = 1; c <= maxTiles; c++)
    for (let r = 1; c * r <= maxTiles; r++) {
      const d = Math.abs(Math.log(ar / (c / r)))
      // ties go to the grid with more tiles
      if (d < bestD - 1e-9 || (Math.abs(d - bestD) < 1e-9 && c * r > best.cols * best.rows)) { bestD = d; best = { cols: c, rows: r } }
    }
  return best
}

/** Illustrative formulas, not any specific model: N = tiles * (side/p)^2 / m^2, or (W'/p)(H'/p)/m^2 for native. */
export function visualTokens(x: TokenInput): TokenResult {
  const m2 = x.merge * x.merge
  if (x.strategy === 'resize') {
    const per = Math.floor(x.side / x.patch) ** 2 / m2
    return { tiles: 1, gridCols: 1, gridRows: 1, thumbnail: false, procW: x.side, procH: x.side, tokensPerTile: per, tokens: per }
  }
  if (x.strategy === 'tiles') {
    const g = bestGrid(x.W, x.H, x.maxTiles)
    const n = g.cols * g.rows
    const thumb = n > 1
    const per = Math.floor(x.side / x.patch) ** 2 / m2
    return { tiles: n, gridCols: g.cols, gridRows: g.rows, thumbnail: thumb, procW: x.side, procH: x.side, tokensPerTile: per, tokens: per * (n + (thumb ? 1 : 0)) }
  }
  // native: shrink to the pixel cap, then round each side down to a multiple of patch * merge
  const unit = x.patch * x.merge
  const scale = Math.min(1, Math.sqrt(x.maxPixels / (x.W * x.H)))
  const w = Math.max(unit, Math.floor((x.W * scale) / unit) * unit)
  const h = Math.max(unit, Math.floor((x.H * scale) / unit) * unit)
  const tokens = (w / x.patch) * (h / x.patch) / m2
  return { tiles: 1, gridCols: 1, gridRows: 1, thumbnail: false, procW: w, procH: h, tokensPerTile: tokens, tokens }
}

/** Prefill FLOPs for the visual tokens through an LLM with P parameters: 2 P N. */
export const prefillFlops = (P: number, N: number): number => 2 * P * N
