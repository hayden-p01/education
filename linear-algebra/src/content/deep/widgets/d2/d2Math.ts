/** Pure math for the Fourier deep dive (n = 8 by default). Complex numbers are [re, im]. */
export type Cx = [number, number]
export const N = 8

const TWO_PI = 2 * Math.PI

/** The lesson's scan line: 8 brightness values across a shelf photo. */
export const SCAN: number[] = [5, 3, 1, 4, 6, 7, 2, 0]

export type SignalId = 'scan' | 'step' | 'bump' | 'spike'
export const SIGNALS: { id: SignalId; label: string; x: number[] }[] = [
  { id: 'scan', label: 'Shelf scan line (the lesson x)', x: SCAN },
  { id: 'bump', label: 'Smooth bump', x: [0, 1, 3, 5, 6, 5, 3, 1] },
  { id: 'step', label: 'Step edge', x: [1, 1, 1, 1, 7, 7, 7, 7] },
  { id: 'spike', label: 'Single spike', x: [0, 0, 0, 6, 0, 0, 0, 0] },
]
export const signalById = (id: SignalId): number[] => SIGNALS.find((s) => s.id === id)!.x

export const cAdd = (a: Cx, b: Cx): Cx => [a[0] + b[0], a[1] + b[1]]
export const cSub = (a: Cx, b: Cx): Cx => [a[0] - b[0], a[1] - b[1]]
export const cMul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
export const cAbs = (a: Cx): number => Math.hypot(a[0], a[1])
export const cArg = (a: Cx): number => Math.atan2(a[1], a[0])
export const cis = (t: number): Cx => [Math.cos(t), Math.sin(t)]

/** F[j][k] = omega^(jk) with omega = exp(-2 pi i / n). */
export function dftMatrix(n = N): Cx[][] {
  return Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, k) => cis((-TWO_PI * ((j * k) % n)) / n)))
}

/** X = F x, the same numbers as np.fft.fft(x). */
export function dft(x: number[]): Cx[] {
  const n = x.length
  return Array.from({ length: n }, (_, k) => {
    let re = 0
    let im = 0
    for (let j = 0; j < n; j++) {
      const w = cis((-TWO_PI * ((j * k) % n)) / n)
      re += x[j] * w[0]
      im += x[j] * w[1]
    }
    return [re, im] as Cx
  })
}

/** Real signal back from its spectrum, x = (1/n) F^H X. Imaginary parts are dropped (they are rounding for real x). */
export function idft(X: Cx[]): number[] {
  const n = X.length
  return Array.from({ length: n }, (_, j) => {
    let re = 0
    for (let k = 0; k < n; k++) {
      const w = cis((TWO_PI * ((j * k) % n)) / n)
      re += X[k][0] * w[0] - X[k][1] * w[1]
    }
    return re / n
  })
}

/** Basis vector w_k[j] = exp(+2 pi i j k / n): a pointer that turns k times counter-clockwise. */
export function basisVector(k: number, n = N): Cx[] {
  return Array.from({ length: n }, (_, j) => cis((TWO_PI * ((j * k) % n)) / n))
}

/** Frequencies added in order, mirror pairs together so every partial sum is real. */
export const GROUPS: number[][] = [[0], [1, 7], [2, 6], [3, 5], [4]]

/** Partial reconstruction using the first `upto` groups: sum over kept k of X_k w_k / n. */
export function partialSum(X: Cx[], upto: number): number[] {
  const n = X.length
  const out = new Array<number>(n).fill(0)
  for (const g of GROUPS.slice(0, upto)) {
    for (const k of g) {
      const w = basisVector(k, n)
      for (let j = 0; j < n; j++) out[j] += (X[k][0] * w[j][0] - X[k][1] * w[j][1]) / n
    }
  }
  return out
}

export const norm2 = (v: number[]): number => Math.sqrt(v.reduce((s, a) => s + a * a, 0))
export const errorNorm = (a: number[], b: number[]): number => norm2(a.map((v, i) => v - b[i]))

/** Cyclic shift: (S x)[j] = x[j-1], s times. */
export function shift(x: number[], s: number): number[] {
  const n = x.length
  return Array.from({ length: n }, (_, j) => x[(((j - s) % n) + n) % n])
}

/** C[j][k] = h[(j-k) mod n]. */
export function circulant(h: number[]): number[][] {
  const n = h.length
  return Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, k) => h[(((j - k) % n) + n) % n]))
}

export function matVec(A: number[][], x: number[]): number[] {
  return A.map((row) => row.reduce((s, a, k) => s + a * x[k], 0))
}

/** Circular convolution, the direct sum over h[k] x[(j-k) mod n]. */
export function circConv(h: number[], x: number[]): number[] {
  const n = x.length
  return Array.from({ length: n }, (_, j) => h.reduce((s, hk, k) => s + hk * x[(((j - k) % n) + n) % n], 0))
}

export type FilterId = 'blur' | 'wide' | 'edge'
export const FILTERS: { id: FilterId; label: string; k: number[] }[] = [
  { id: 'blur', label: 'Blur 1-2-1', k: [0.5, 0.25, 0, 0, 0, 0, 0, 0.25] },
  { id: 'wide', label: 'Wide blur 1-2-3-2-1', k: [3 / 9, 2 / 9, 1 / 9, 0, 0, 0, 1 / 9, 2 / 9] },
  { id: 'edge', label: 'Edge (difference)', k: [0, -0.5, 0, 0, 0, 0, 0, 0.5] },
]

/** h = (1-t) delta + t K, so t = 0 is the identity and t = 1 is the full filter. */
export function filterAt(id: FilterId, t: number): number[] {
  const k = FILTERS.find((f) => f.id === id)!.k
  return k.map((v, i) => t * v + (i === 0 ? 1 - t : 0))
}

export type ConvStats = { minAbs: number; maxAbs: number; cond: number; singular: boolean; det: number }
export function filterStats(H: Cx[]): ConvStats {
  const a = H.map(cAbs)
  const minAbs = Math.min(...a)
  const maxAbs = Math.max(...a)
  const singular = minAbs < 1e-12
  return { minAbs, maxAbs, cond: singular ? Infinity : maxAbs / minAbs, singular, det: a.reduce((p, v) => p * v, 1) }
}

/** Recursive radix-2 FFT, the even-odd split of the lesson. Length must be a power of 2. */
export function fftRecursive(x: Cx[]): Cx[] {
  const n = x.length
  if (n === 1) return [x[0]]
  const E = fftRecursive(x.filter((_, i) => i % 2 === 0))
  const O = fftRecursive(x.filter((_, i) => i % 2 === 1))
  const out = new Array<Cx>(n)
  for (let k = 0; k < n / 2; k++) {
    const t = cMul(cis((-TWO_PI * k) / n), O[k])
    out[k] = cAdd(E[k], t)
    out[k + n / 2] = cSub(E[k], t)
  }
  return out
}

/** Wrap an angle to (-pi, pi]. */
export const wrap = (a: number): number => {
  let t = a % TWO_PI
  if (t > Math.PI) t -= TWO_PI
  if (t <= -Math.PI) t += TWO_PI
  return t
}
