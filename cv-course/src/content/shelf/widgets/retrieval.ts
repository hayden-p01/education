import { clamp, gaussian, rng } from '../../../components/geom'

export type Sku = { id: string; name: string; group: string; angle: number }
export type GalleryItem = { sku: number; x: number; y: number }

const deg = (a: number) => (a * Math.PI) / 180

/** Eight SKUs in four product groups. Lookalike flavours of one brand sit about 12 degrees apart. */
export const SKUS: Sku[] = [
  { id: 'cola', name: 'Cola classic', group: 'cola', angle: 40 },
  { id: 'colaz', name: 'Cola zero', group: 'cola', angle: 52 },
  { id: 'oj', name: 'Orange juice', group: 'juice', angle: 100 },
  { id: 'apple', name: 'Apple juice', group: 'juice', angle: 112 },
  { id: 'salt', name: 'Chips salted', group: 'chips', angle: 150 },
  { id: 'bbq', name: 'Chips BBQ', group: 'chips', angle: 162 },
  { id: 'soap', name: 'Dish soap', group: 'home', angle: 205 },
  { id: 'tea', name: 'Iced tea', group: 'tea', angle: 235 },
]

/** Seeded gallery: 6 reference embeddings per SKU, 3 degrees of angular spread, radius 0.55 to 1.0. */
export function makeGallery(seed = 11, perSku = 6): GalleryItem[] {
  const r = rng(seed)
  const out: GalleryItem[] = []
  SKUS.forEach((s, i) => {
    for (let k = 0; k < perSku; k++) {
      const a = deg(s.angle + 3 * gaussian(r))
      const rad = 0.55 + 0.45 * r()
      out.push({ sku: i, x: rad * Math.cos(a), y: rad * Math.sin(a) })
    }
  })
  return out
}

export const cosine = (a: { x: number; y: number }, b: { x: number; y: number }): number => {
  const na = Math.hypot(a.x, a.y)
  const nb = Math.hypot(b.x, b.y)
  if (na < 1e-9 || nb < 1e-9) return 0
  return (a.x * b.x + a.y * b.y) / (na * nb)
}
export const angleDeg = (a: { x: number; y: number }) => (Math.atan2(a.y, a.x) * 180) / Math.PI
/** Angle between two vectors in degrees, in [0, 180]. */
export const angleBetween = (a: { x: number; y: number }, b: { x: number; y: number }) => (Math.acos(clamp(cosine(a, b), -1, 1)) * 180) / Math.PI

export type Neighbor = { index: number; sku: number; cos: number; angle: number }

export function topK(q: { x: number; y: number }, gallery: GalleryItem[], k: number): Neighbor[] {
  return gallery
    .map((g, index) => ({ index, sku: g.sku, cos: cosine(q, g), angle: angleBetween(q, g) }))
    .sort((a, b) => b.cos - a.cos)
    .slice(0, k)
}

export type Decision = {
  verdict: 'sku' | 'unknown' | 'ambiguous'
  winner: number
  votes: number[]
  best: number
  second: number
  margin: number
  secondSku: number
  reason: string
}

/**
 * Similarity-weighted vote over the top k, then two gates:
 * best cosine below tau means unknown; best minus the best cosine of any other SKU below `margin` means ambiguous.
 */
export function decide(q: { x: number; y: number }, gallery: GalleryItem[], k: number, tau: number, margin: number): Decision {
  const nn = topK(q, gallery, k)
  const votes = SKUS.map(() => 0)
  for (const n of nn) votes[n.sku] += Math.max(0, n.cos)
  const winner = votes.indexOf(Math.max(...votes))
  const all = topK(q, gallery, gallery.length)
  const best = all[0].cos
  const other = all.find((n) => n.sku !== all[0].sku)
  const second = other ? other.cos : -1
  const m = best - second
  let verdict: Decision['verdict'] = 'sku'
  let reason = `${SKUS[winner].name} wins the vote`
  if (best < tau) {
    verdict = 'unknown'
    reason = `best cosine ${best.toFixed(3)} is below tau ${tau.toFixed(3)}`
  } else if (m < margin) {
    verdict = 'ambiguous'
    reason = `margin ${m.toFixed(3)} to ${other ? SKUS[other.sku].name : 'none'} is below ${margin.toFixed(3)}`
  }
  return { verdict, winner, votes, best, second, margin: m, secondSku: other ? other.sku : -1, reason }
}

/** The Play path: from Cola zero to Cola classic, then out into the empty sector (angles about -20 to -70 degrees). */
export function pathPoint(t: number): { x: number; y: number } {
  const u = clamp(t, 0, 1)
  let angle: number
  let radius = 0.8
  if (u < 0.4) angle = 52 - 12 * (u / 0.4)
  else {
    const v = (u - 0.4) / 0.6
    angle = 40 - 110 * v
    radius = 0.8 - 0.1 * v
  }
  return { x: radius * Math.cos(deg(angle)), y: radius * Math.sin(deg(angle)) }
}
