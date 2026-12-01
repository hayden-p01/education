import { rng } from '../../../components/geom'

export type PBox = { x1: number; y1: number; x2: number; y2: number }
export type Tile = PBox

/** Reference photo the schematic shelf is generated in; other photo sizes scale it. */
export const REF_W = 4032
export const REF_H = 3024

/** Seeded schematic shelf in reference-photo pixels: 4 rows, facings 110-210 px wide, 260-420 px tall. */
export function shelfBoxes(seed = 7): PBox[] {
  const r = rng(seed)
  const out: PBox[] = []
  for (let row = 0; row < 4; row++) {
    const base = 650 + row * 640
    let x = 40
    while (x < REF_W - 250) {
      const w = 110 + Math.floor(r() * 101)
      const h = 260 + Math.floor(r() * 161)
      if (r() > 0.08) out.push({ x1: x, y1: base - h, x2: x + w, y2: base })
      x += w + 2 + Math.floor(r() * 6)
    }
  }
  return out
}

export function scaleBoxes(boxes: PBox[], s: number): PBox[] {
  return boxes.map((b) => ({ x1: b.x1 * s, y1: b.y1 * s, x2: b.x2 * s, y2: b.y2 * s }))
}

function starts(length: number, tile: number, stride: number): number[] {
  if (length <= tile) return [0]
  const s: number[] = []
  for (let p = 0; p + tile < length; p += stride) s.push(p)
  s.push(length - tile) // last tile is pushed back inside the image
  return s
}

/** Tile grid with `overlap` pixels shared by neighbours (stride = tile - overlap, at least 16 px). */
export function planTiles(W: number, H: number, tile: number, overlap: number): Tile[] {
  const stride = Math.max(16, tile - overlap)
  const out: Tile[] = []
  for (const y of starts(H, tile, stride)) for (const x of starts(W, tile, stride)) out.push({ x1: x, y1: y, x2: Math.min(W, x + tile), y2: Math.min(H, y + tile) })
  return out
}

export type BoxStatus = 'whole' | 'duplicate' | 'cut' | 'lost'

/**
 * Classify one box against the tiles.
 * lost: not whole in any tile (the failure case: every tile sees only a fragment).
 * cut: whole in some tile but also fragmented by another tile's border (needs the border rule).
 * duplicate: whole in two or more tiles (needs NMS across the seam).
 * whole: whole in exactly one tile and touching no other tile.
 */
export function classifyBox(b: PBox, tiles: Tile[]): { status: BoxStatus; whole: number; touched: number } {
  let whole = 0
  let touched = 0
  for (const t of tiles) {
    const ix = Math.min(b.x2, t.x2) - Math.max(b.x1, t.x1)
    const iy = Math.min(b.y2, t.y2) - Math.max(b.y1, t.y1)
    if (ix <= 0 || iy <= 0) continue
    touched++
    if (b.x1 >= t.x1 && b.x2 <= t.x2 && b.y1 >= t.y1 && b.y2 <= t.y2) whole++
  }
  let status: BoxStatus
  if (whole === 0) status = 'lost'
  else if (whole >= 2) status = 'duplicate'
  else if (touched > 1) status = 'cut'
  else status = 'whole'
  return { status, whole, touched }
}

export type TilingStats = {
  tiles: number
  cols: number
  rows: number
  tilePx: number
  scale: number
  downscale: number
  compute: number
  minWidthModel: number
  counts: Record<BoxStatus, number>
  statuses: BoxStatus[]
  singlePassMinWidth: number
}

/** Everything the planner shows, for a photo of W x H, with boxes already in photo pixels. */
export function tilingStats(W: number, H: number, tile: number, overlap: number, model: number, boxes: PBox[]): TilingStats {
  const tiles = planTiles(W, H, tile, overlap)
  const cols = new Set(tiles.map((t) => t.x1)).size
  const rows = new Set(tiles.map((t) => t.y1)).size
  const tilePx = Math.min(tile, Math.max(W, H))
  const scale = model / Math.min(tilePx, Math.max(W, H))
  const counts: Record<BoxStatus, number> = { whole: 0, duplicate: 0, cut: 0, lost: 0 }
  const statuses = boxes.map((b) => {
    const c = classifyBox(b, tiles)
    counts[c.status]++
    return c.status
  })
  const minW = boxes.length ? Math.min(...boxes.map((b) => b.x2 - b.x1)) : 0
  return {
    tiles: tiles.length,
    cols,
    rows,
    tilePx,
    scale,
    downscale: 1 / scale,
    compute: tiles.length,
    minWidthModel: minW * scale,
    counts,
    statuses,
    singlePassMinWidth: minW * (model / Math.max(W, H)),
  }
}
