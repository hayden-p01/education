import { rng, gaussian, svd2, type Mat2 } from '../../../../components'

export type Mat = number[][]

// ---------- weight gradient explorer (2x2 layer) ----------
/** The fixed 2x2 weight used in the explorer and in the lesson's hand example. */
export const W0: Mat = [
  [2, 1],
  [0, 3],
]

export type Example = { x: number[]; g: number[] }

/** Four fixed examples; the first is the lesson's hand case. */
export const EXAMPLES: Example[] = [
  { x: [1, 2], g: [1, -2] },
  { x: [3, -1], g: [0.5, 1] },
  { x: [-1, 1], g: [-1, 0.5] },
  { x: [0.5, -2], g: [2, 1] },
]

export const matVec = (W: Mat, x: number[]): number[] => W.map((row) => row.reduce((s, w, j) => s + w * x[j], 0))

/** g x^T: entry (i, j) is g_i x_j. Shape (len g, len x). */
export const outer = (g: number[], x: number[]): Mat => g.map((gi) => x.map((xj) => gi * xj))

const addMat = (a: Mat, b: Mat): Mat => a.map((r, i) => r.map((v, j) => v + b[i][j]))

/** Sum of g_b x_b^T over examples, which equals G^T X with examples as rows. */
export function batchGrad(ex: Example[]): Mat {
  return ex.reduce<Mat>((acc, e) => addMat(acc, outer(e.g, e.x)), [
    [0, 0],
    [0, 0],
  ])
}

/**
 * Loss L = sum_b 0.5 ||W x_b - t_b||^2 with each target t_b chosen so that dL/dy_b = g_b at W0.
 * So the gradient with respect to W at W0 is exactly sum_b g_b x_b^T.
 */
export function lossAt(W: Mat, ex: Example[]): number {
  let L = 0
  for (const e of ex) {
    const y0 = matVec(W0, e.x)
    const t = y0.map((v, i) => v - e.g[i])
    const y = matVec(W, e.x)
    L += 0.5 * y.reduce((s, v, i) => s + (v - t[i]) ** 2, 0)
  }
  return L
}

const nudged = (W: Mat, i: number, j: number, h: number): Mat => W.map((r, a) => r.map((v, b) => (a === i && b === j ? v + h : v)))

export function fdEntry(ex: Example[], i: number, j: number, h: number) {
  const L0 = lossAt(W0, ex)
  const Lp = lossAt(nudged(W0, i, j, h), ex)
  const Lm = lossAt(nudged(W0, i, j, -h), ex)
  return { central: (Lp - Lm) / (2 * h), oneSided: (Lp - L0) / h, L0 }
}

/** Numerical rank of a 2x2 matrix. */
export function rank2(m: Mat): number {
  const s = svd2([m[0][0], m[0][1], m[1][0], m[1][1]] as Mat2)
  const sv = [...s.s]
  const top = Math.max(...sv)
  if (top < 1e-12) return 0
  return sv.filter((v) => v > 1e-9 * top).length
}

// ---------- shape checker ----------
export type Dims = { B: number; nin: number; nout: number }
export type Shape = [number, number]
export type Verdict = 'correct' | 'error' | 'wrong-shape' | 'silent'
export type Candidate = { label: string; run: (d: Dims) => { shape?: Shape | [number]; error?: string }; correct: boolean }

const shapeOf = (name: 'G' | 'X' | 'W', d: Dims): Shape => (name === 'G' ? [d.B, d.nout] : name === 'X' ? [d.B, d.nin] : [d.nout, d.nin])
const tr = (s: Shape): Shape => [s[1], s[0]]
function mm(a: Shape, b: Shape): { shape?: Shape; error?: string } {
  if (a[1] !== b[0]) return { error: `inner sizes ${a[1]} and ${b[0]} differ` }
  return { shape: [a[0], b[1]] }
}
const prod = (an: 'G' | 'X' | 'W', at: boolean, bn: 'G' | 'X' | 'W', bt: boolean) => (d: Dims) => {
  const a = shapeOf(an, d)
  const b = shapeOf(bn, d)
  return mm(at ? tr(a) : a, bt ? tr(b) : b)
}
const sumAxis = (n: 'G' | 'X', axis: 0 | 1) => (d: Dims) => {
  const s = shapeOf(n, d)
  return { shape: [s[1 - axis]] as [number] }
}

export type Target = 'W.grad' | 'X.grad' | 'b.grad'
export const CANDIDATES: Record<Target, Candidate[]> = {
  'W.grad': [
    { label: 'G.T @ X', run: prod('G', true, 'X', false), correct: true },
    { label: 'X.T @ G', run: prod('X', true, 'G', false), correct: false },
    { label: 'G @ X', run: prod('G', false, 'X', false), correct: false },
    { label: 'G @ X.T', run: prod('G', false, 'X', true), correct: false },
  ],
  'X.grad': [
    { label: 'G @ W', run: prod('G', false, 'W', false), correct: true },
    { label: 'G @ W.T', run: prod('G', false, 'W', true), correct: false },
    { label: 'G.T @ W', run: prod('G', true, 'W', false), correct: false },
    { label: 'W.T @ G.T', run: prod('W', true, 'G', true), correct: false },
  ],
  'b.grad': [
    { label: 'G.sum(0)', run: sumAxis('G', 0), correct: true },
    { label: 'G.sum(1)', run: sumAxis('G', 1), correct: false },
    { label: 'X.sum(0)', run: sumAxis('X', 0), correct: false },
  ],
}

export const targetShape = (t: Target, d: Dims): number[] => (t === 'W.grad' ? [d.nout, d.nin] : t === 'X.grad' ? [d.B, d.nin] : [d.nout])

export function judge(t: Target, c: Candidate, d: Dims): { text: string; verdict: Verdict } {
  const r = c.run(d)
  if (r.error) return { text: `error: ${r.error}`, verdict: 'error' }
  const want = targetShape(t, d)
  const got = r.shape as number[]
  const fmtS = (s: number[]) => `(${s.join(', ')})`
  const same = got.length === want.length && got.every((v, i) => v === want[i])
  if (!same) return { text: `${fmtS(got)}, wanted ${fmtS(want)}`, verdict: 'wrong-shape' }
  if (c.correct) return { text: `${fmtS(got)} matches`, verdict: 'correct' }
  return { text: `${fmtS(got)} passes the shape check but is the wrong formula`, verdict: 'silent' }
}

// ---------- gradient check lab ----------
export const LAB_ROWS = 3
export const LAB_COLS = 4

export type Lab = { W: number[][]; x: number[]; t: number[]; V: number[][] }

export function makeLab(seed = 7): Lab {
  const r = rng(seed)
  const W = Array.from({ length: LAB_ROWS }, () => Array.from({ length: LAB_COLS }, () => 0.6 * gaussian(r)))
  const x = Array.from({ length: LAB_COLS }, () => gaussian(r))
  const t = Array.from({ length: LAB_ROWS }, () => 0.5 * gaussian(r))
  const V0 = Array.from({ length: LAB_ROWS }, () => Array.from({ length: LAB_COLS }, () => gaussian(r)))
  const nrm = Math.sqrt(V0.flat().reduce((s, v) => s + v * v, 0))
  return { W, x, t, V: V0.map((row) => row.map((v) => v / nrm)) }
}

const id = (v: number) => v
/** L(W) = 0.5 * sum (tanh(Wx) - t)^2, with every operation rounded by `r` (float32 emulation). */
export function labLoss(lab: Lab, W: number[][], r: (v: number) => number): number {
  let s = 0
  for (let i = 0; i < LAB_ROWS; i++) {
    let y = 0
    for (let j = 0; j < LAB_COLS; j++) y = r(y + r(r(W[i][j]) * r(lab.x[j])))
    const d = r(r(Math.tanh(y)) - r(lab.t[i]))
    s = r(s + r(0.5 * r(d * d)))
  }
  return s
}

/** Analytic dL/dW = g x^T with g_i = (tanh y_i - t_i)(1 - tanh^2 y_i). */
export function labGrad(lab: Lab): number[][] {
  const y = matVec(lab.W, lab.x)
  const g = y.map((v, i) => (Math.tanh(v) - lab.t[i]) * (1 - Math.tanh(v) ** 2))
  return outer(g, lab.x)
}

export const dotMat = (A: number[][], B: number[][]) => A.reduce((s, row, i) => s + row.reduce((q, v, j) => q + v * B[i][j], 0), 0)

export type FdPoint = { logh: number; central: number; oneSided: number; relCentral: number; relOne: number }

/** Finite-difference slope of L along V at step h, and its relative error against <grad, V>. */
export function fdPoint(lab: Lab, logh: number, f32: boolean, bug: boolean): FdPoint {
  const r = f32 ? Math.fround : id
  const h = r(10 ** logh)
  const shift = (s: number) => lab.W.map((row, i) => row.map((w, j) => r(r(w) + r(s * h * lab.V[i][j]))))
  const L0 = labLoss(lab, lab.W.map((row) => row.map(r)), r)
  const Lp = labLoss(lab, shift(1), r)
  const Lm = labLoss(lab, shift(-1), r)
  const central = (Lp - Lm) / (2 * h)
  const oneSided = (Lp - L0) / h
  const a = dotMat(labGrad(lab), lab.V) * (bug ? 1.01 : 1)
  const rel = (b: number) => Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b), 1e-300)
  return { logh, central, oneSided, relCentral: rel(central), relOne: rel(oneSided) }
}

export function fdCurve(lab: Lab, f32: boolean, bug: boolean): FdPoint[] {
  const out: FdPoint[] = []
  for (let k = 0; k <= 40; k++) out.push(fdPoint(lab, -10 + k * 0.25, f32, bug))
  return out
}

export const analyticSlope = (lab: Lab, bug: boolean) => dotMat(labGrad(lab), lab.V) * (bug ? 1.01 : 1)
