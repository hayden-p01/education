/** Pure 2D Fourier math for the frequency playground. Images are N x N, row-major, img[v * N + u]. */
export const N = 32
export type Img = Float64Array
export type Spec = { re: Float64Array; im: Float64Array }

const COS = new Float64Array(N * N)
const SIN = new Float64Array(N * N)
for (let k = 0; k < N; k++) for (let n = 0; n < N; n++) {
  COS[k * N + n] = Math.cos((2 * Math.PI * k * n) / N)
  SIN[k * N + n] = Math.sin((2 * Math.PI * k * n) / N)
}

/** Signed frequency index of bin k, in [-N/2, N/2). */
export const freqOf = (k: number): number => (k < N / 2 ? k : k - N)
const wrap = (k: number): number => ((k % N) + N) % N

function transform(re: Float64Array, im: Float64Array, sign: 1 | -1): Spec {
  // 1D transforms along rows, then along columns. sign -1 is the forward DFT, +1 the (unscaled) inverse.
  const tr = new Float64Array(N * N)
  const ti = new Float64Array(N * N)
  for (let v = 0; v < N; v++) {
    for (let k = 0; k < N; k++) {
      let sr = 0
      let si = 0
      for (let u = 0; u < N; u++) {
        const c = COS[k * N + u]
        const s = sign * SIN[k * N + u]
        const a = re[v * N + u]
        const b = im[v * N + u]
        sr += a * c - b * s
        si += a * s + b * c
      }
      tr[v * N + k] = sr
      ti[v * N + k] = si
    }
  }
  const or = new Float64Array(N * N)
  const oi = new Float64Array(N * N)
  for (let k = 0; k < N; k++) {
    for (let l = 0; l < N; l++) {
      let sr = 0
      let si = 0
      for (let v = 0; v < N; v++) {
        const c = COS[l * N + v]
        const s = sign * SIN[l * N + v]
        const a = tr[v * N + k]
        const b = ti[v * N + k]
        sr += a * c - b * s
        si += a * s + b * c
      }
      or[l * N + k] = sr
      oi[l * N + k] = si
    }
  }
  return { re: or, im: oi }
}

/** F[l * N + k] is the coefficient of the mode with kx = k cycles per image across, ky = l cycles per image down. */
export const dft2 = (img: Img): Spec => transform(img, new Float64Array(N * N), -1)

export function idft2(sp: Spec): Img {
  const o = transform(sp.re, sp.im, 1)
  return o.re.map((v) => v / (N * N))
}

export const magnitude = (sp: Spec): Float64Array => sp.re.map((r, i) => Math.hypot(r, sp.im[i]))

/** Cosine grating with kx, ky cycles per image width and height, amplitude amp, phase in radians. Values around 0. */
export function sinusoid(kx: number, ky: number, phase: number, amp = 1): Img {
  const o = new Float64Array(N * N)
  for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) o[v * N + u] = amp * Math.cos((2 * Math.PI * (kx * u + ky * v)) / N + phase)
  return o
}

/** A price tag on a shelf edge: bright label, a barcode of dark bars, a dark price box. Values in [0, 1]. */
export function priceTag(): Img {
  const o = new Float64Array(N * N).fill(0.22)
  for (let v = 5; v < 27; v++) for (let u = 3; u < 29; u++) o[v * N + u] = 0.85
  const bars = [8, 10, 11, 13, 16, 17, 19, 22, 23, 25]
  for (const u of bars) for (let v = 8; v < 17; v++) o[v * N + u] = 0.1
  for (let v = 19; v < 24; v++) for (let u = 6; u < 14; u++) o[v * N + u] = 0.1
  return o
}

/** A round plate seen from above with a rim, for the phase swap. Values in [0, 1]. */
export function plate(): Img {
  const o = new Float64Array(N * N).fill(0.2)
  for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) {
    const r = Math.hypot(u - 15.5, v - 15.5)
    if (r < 12) o[v * N + u] = r > 9.5 ? 0.9 : 0.55
    if (r < 3.5) o[v * N + u] = 0.95
  }
  return o
}

export type MaskKind = 'low' | 'high' | 'band'

/** Radial ideal mask over the DFT grid (natural bin order). r is the cutoff radius in cycles per image; band keeps r-2..r+2. */
export function idealMask(kind: MaskKind, r: number): Float64Array {
  const m = new Float64Array(N * N)
  for (let l = 0; l < N; l++) for (let k = 0; k < N; k++) {
    const rad = Math.hypot(freqOf(k), freqOf(l))
    m[l * N + k] = kind === 'low' ? (rad <= r ? 1 : 0) : kind === 'high' ? (rad > r ? 1 : 0) : Math.abs(rad - r) <= 2 ? 1 : 0
  }
  return m
}

export function applyMask(sp: Spec, mask: Float64Array): Spec {
  return { re: sp.re.map((v, i) => v * mask[i]), im: sp.im.map((v, i) => v * mask[i]) }
}

export const filterImage = (img: Img, mask: Float64Array): Img => idft2(applyMask(dft2(img), mask))

/** Conjugate pairs of bins, one representative each, excluding DC, ordered by "freq" (lowest radius first) or "mag" (largest magnitude first). */
export function componentOrder(sp: Spec, by: 'freq' | 'mag'): number[] {
  const seen = new Set<number>()
  const reps: number[] = []
  for (let l = 0; l < N; l++) for (let k = 0; k < N; k++) {
    const i = l * N + k
    const j = wrap(-l) * N + wrap(-k)
    const rep = Math.min(i, j)
    if (rep === 0 || seen.has(rep)) continue
    seen.add(rep)
    reps.push(rep)
  }
  const mag = magnitude(sp)
  const rad = (i: number) => Math.hypot(freqOf(i % N), freqOf(Math.floor(i / N)))
  return reps.sort((a, b) => (by === 'mag' ? mag[b] - mag[a] || a - b : rad(a) - rad(b) || a - b))
}

/** Mask that keeps DC and the first K conjugate pairs of `order`. */
export function keepFirst(order: number[], K: number): Float64Array {
  const m = new Float64Array(N * N)
  m[0] = 1
  for (let t = 0; t < Math.min(K, order.length); t++) {
    const i = order[t]
    m[i] = 1
    m[wrap(-Math.floor(i / N)) * N + wrap(-(i % N))] = 1
  }
  return m
}

/** Keep the magnitude of A everywhere; blend the phase of A (t = 0) toward the phase of B (t = 1). */
export function phaseMix(a: Spec, b: Spec, t: number): Spec {
  const re = new Float64Array(N * N)
  const im = new Float64Array(N * N)
  for (let i = 0; i < N * N; i++) {
    const ma = Math.hypot(a.re[i], a.im[i])
    const mb = Math.hypot(b.re[i], b.im[i])
    const ua = ma > 1e-12 ? [a.re[i] / ma, a.im[i] / ma] : [1, 0]
    const ub = mb > 1e-12 ? [b.re[i] / mb, b.im[i] / mb] : ua
    let zr = (1 - t) * ua[0] + t * ub[0]
    let zi = (1 - t) * ua[1] + t * ub[1]
    const zm = Math.hypot(zr, zi)
    if (zm < 1e-9) { zr = ua[0]; zi = ua[1] } else { zr /= zm; zi /= zm }
    re[i] = ma * zr
    im[i] = ma * zi
  }
  return { re, im }
}

/** Root-mean-square difference. */
export const rmse = (a: Img, b: Img): number => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length)

/** Centered log-magnitude for display, scaled to [0, 1]. Index [(v) * N + u] with the origin at (N/2, N/2). */
export function logSpectrum(sp: Spec, ref?: number): Float64Array {
  const mag = magnitude(sp)
  const top = ref ?? Math.max(...mag.filter((_, i) => i !== 0), 1e-9)
  const o = new Float64Array(N * N)
  for (let l = 0; l < N; l++) for (let k = 0; k < N; k++) {
    const du = (k + N / 2) % N
    const dv = (l + N / 2) % N
    o[dv * N + du] = Math.min(1, Math.log1p((20 * mag[l * N + k]) / top) / Math.log1p(20))
  }
  return o
}

/** Frequency response |H| of a 1D kernel at `bins` frequencies from 0 to 0.5 cycles per sample. */
export function response1d(kernel: number[], bins: number): number[] {
  return Array.from({ length: bins + 1 }, (_, b) => {
    const f = (0.5 * b) / bins
    let re = 0
    let im = 0
    kernel.forEach((h, n) => { re += h * Math.cos(2 * Math.PI * f * n); im -= h * Math.sin(2 * Math.PI * f * n) })
    return Math.hypot(re, im)
  })
}
