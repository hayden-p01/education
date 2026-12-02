import { gaussian, rng } from '../../../../components'

export const N = 64
export const R = 4 // search radius in pixels at every level
const PATCH = 3 // patch half-size: 7 x 7 patches

export type Img = { n: number; v: Float64Array }

/** Periodic texture: a sum of random plane waves with integer frequencies, so a shift is an exact translation. */
export function texture(seed = 4): Img {
  const r = rng(seed)
  const waves = Array.from({ length: 14 }, () => ({
    fx: Math.round((r() - 0.5) * 12),
    fy: Math.round((r() - 0.5) * 12),
    ph: r() * 2 * Math.PI,
    a: 0.5 + r(),
  }))
  const v = new Float64Array(N * N)
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let s = 0
      for (const w of waves) s += w.a * Math.cos((2 * Math.PI * (w.fx * x + w.fy * y)) / N + w.ph)
      v[y * N + x] = s
    }
  return { n: N, v }
}

/** Frame 2: frame 1 shifted by (dx, dy), plus a little noise. */
export function shifted(img: Img, dx: number, dy: number, noise = 0.15, seed = 9): Img {
  const r = rng(seed)
  const v = new Float64Array(N * N)
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const sx = (((x - dx) % N) + N) % N
      const sy = (((y - dy) % N) + N) % N
      v[y * N + x] = img.v[sy * N + sx] + noise * gaussian(r)
    }
  return { n: N, v }
}

/** Box-downsample by 2 (average of 2 x 2 blocks). */
export function down(img: Img): Img {
  const n = img.n / 2
  const v = new Float64Array(n * n)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) v[y * n + x] = (img.v[2 * y * img.n + 2 * x] + img.v[2 * y * img.n + 2 * x + 1] + img.v[(2 * y + 1) * img.n + 2 * x] + img.v[(2 * y + 1) * img.n + 2 * x + 1]) / 4
  return { n, v }
}

export const pyramid = (img: Img, levels = 3): Img[] => {
  const out = [img]
  for (let l = 1; l < levels; l++) out.push(down(out[l - 1]))
  return out
}

const at = (img: Img, x: number, y: number) => img.v[((((y % img.n) + img.n) % img.n) * img.n) + ((x % img.n) + img.n) % img.n]

/** Normalised cross-correlation of the patch around p in a and the patch around q in b. */
export function ncc(a: Img, ax: number, ay: number, b: Img, bx: number, by: number): number {
  let sa = 0
  let sb = 0
  let saa = 0
  let sbb = 0
  let sab = 0
  let cnt = 0
  for (let j = -PATCH; j <= PATCH; j++)
    for (let i = -PATCH; i <= PATCH; i++) {
      const p = at(a, ax + i, ay + j)
      const q = at(b, bx + i, by + j)
      sa += p
      sb += q
      saa += p * p
      sbb += q * q
      sab += p * q
      cnt++
    }
  const cov = sab - (sa * sb) / cnt
  const va = saa - (sa * sa) / cnt
  const vb = sbb - (sb * sb) / cnt
  return va < 1e-9 || vb < 1e-9 ? 0 : cov / Math.sqrt(va * vb)
}

/** Correlation of the patch at (x, y) in a against displacements cx + i, cy + j for i, j in [-R, R]. Row-major, (2R+1)^2. */
export function costSlice(a: Img, b: Img, x: number, y: number, cx: number, cy: number): number[] {
  const out: number[] = []
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) out.push(ncc(a, x, y, b, x + cx + i, y + cy + j))
  return out
}

export function argmaxSlice(c: number[], cx: number, cy: number): [number, number] {
  let k = 0
  for (let i = 1; i < c.length; i++) if (c[i] > c[k]) k = i
  const w = 2 * R + 1
  return [cx + (k % w) - R, cy + Math.floor(k / w) - R]
}

/** Soft-argmax over the slice: the expected displacement under softmax(corr / temp). */
export function softArgmax(c: number[], cx: number, cy: number, temp = 0.05): [number, number] {
  const m = Math.max(...c)
  const e = c.map((v) => Math.exp((v - m) / temp))
  const s = e.reduce((a, b) => a + b, 0)
  const w = 2 * R + 1
  let ux = 0
  let uy = 0
  e.forEach((p, k) => {
    ux += (p / s) * (cx + (k % w) - R)
    uy += (p / s) * (cy + Math.floor(k / w) - R)
  })
  return [ux, uy]
}

export type FlowEstimate = {
  /** Displacement found at each level, finest first, in that level's pixels. */
  levels: [number, number][]
  /** Final displacement in full-resolution pixels. */
  flow: [number, number]
  /** The slice of the last (finest) level and the centre it is built around. */
  slice: number[]
  centre: [number, number]
  soft: [number, number]
}

/** Estimate the displacement of pixel (x, y) with `levels` pyramid levels (1 = single level). */
export function estimate(p1: Img[], p2: Img[], x: number, y: number, levels: number): FlowEstimate {
  let cx = 0
  let cy = 0
  const found: [number, number][] = []
  let slice: number[] = []
  let centre: [number, number] = [0, 0]
  for (let l = levels - 1; l >= 0; l--) {
    const s = 2 ** l
    slice = costSlice(p1[l], p2[l], Math.round(x / s), Math.round(y / s), cx, cy)
    centre = [cx, cy]
    const [ux, uy] = argmaxSlice(slice, cx, cy)
    found.unshift([ux, uy])
    if (l > 0) {
      cx = ux * 2
      cy = uy * 2
    } else {
      cx = ux
      cy = uy
    }
  }
  return { levels: found, flow: [cx, cy], slice, centre, soft: softArgmax(slice, centre[0], centre[1]) }
}
