/** Pure math for lesson 15B: the tiny network (2 inputs, 2 hidden ReLU units, 1 output) and the chain-cost counter. */

export type V2 = readonly [number, number]

export type Net = {
  x: V2
  /** W1 in row-major order: rows are hidden units. */
  W1: readonly [number, number, number, number]
  b1: V2
  /** W2 is 1x2. */
  W2: V2
  b2: number
  t: number
}

/** The numbers used in the lesson text. */
export const LESSON_NET: Net = { x: [1, 2], W1: [1, 1, 1, -1], b1: [-1, 0], W2: [0.5, -1], b2: 0.5, t: 1 }

export type Fwd = { z: V2; h: V2; y: number; L: number }
export type Bwd = {
  gy: number
  dW2: V2
  db2: number
  gh: V2
  gz: V2
  dW1: readonly [number, number, number, number]
  db1: V2
  gx: V2
}

export function forward(n: Net): Fwd {
  const [a, b, c, d] = n.W1
  const z: V2 = [a * n.x[0] + b * n.x[1] + n.b1[0], c * n.x[0] + d * n.x[1] + n.b1[1]]
  const h: V2 = [Math.max(0, z[0]), Math.max(0, z[1])]
  const y = n.W2[0] * h[0] + n.W2[1] * h[1] + n.b2
  return { z, h, y, L: 0.5 * (y - n.t) ** 2 }
}

/** One vector-Jacobian product per node, in reverse order. */
export function backward(n: Net, f: Fwd): Bwd {
  const gy = f.y - n.t
  const dW2: V2 = [gy * f.h[0], gy * f.h[1]]
  const gh: V2 = [n.W2[0] * gy, n.W2[1] * gy]
  const gz: V2 = [f.z[0] > 0 ? gh[0] : 0, f.z[1] > 0 ? gh[1] : 0]
  const dW1 = [gz[0] * n.x[0], gz[0] * n.x[1], gz[1] * n.x[0], gz[1] * n.x[1]] as const
  const [a, b, c, d] = n.W1
  const gx: V2 = [a * gz[0] + c * gz[1], b * gz[0] + d * gz[1]]
  return { gy, dW2, db2: gy, gh, gz, dW1, db1: gz, gx }
}

/** Forward mode on the same net: the tangent of L when x moves along v (one JVP). */
export function jvpLoss(n: Net, v: V2): number {
  const f = forward(n)
  const [a, b, c, d] = n.W1
  const dz: V2 = [a * v[0] + b * v[1], c * v[0] + d * v[1]]
  const dh: V2 = [f.z[0] > 0 ? dz[0] : 0, f.z[1] > 0 ? dz[1] : 0]
  const dy = n.W2[0] * dh[0] + n.W2[1] * dh[1]
  return (f.y - n.t) * dy
}

/** Chain of k layers: J_1 is w x n, J_2..J_{k-1} are w x w, J_k is m x w (k >= 2). Multiply-adds for the full Jacobian. */
export type ChainSpec = { n: number; m: number; w: number; k: number }
export type ChainCost = { forward: number; reverse: number; memForward: number; memReverse: number; memCheckpoint: number; extraCheckpoint: number }

export function chainCost({ n, m, w, k }: ChainSpec): ChainCost {
  const mid = Math.max(0, k - 2)
  const forward = mid * w * w * n + m * w * n
  const reverse = mid * m * w * w + m * w * n
  // Numbers kept besides the weights: forward mode holds one tangent vector, reverse mode holds every layer's activation.
  const memForward = w
  const memReverse = k * w
  const segs = Math.max(1, Math.round(Math.sqrt(k)))
  const memCheckpoint = (segs + Math.ceil(k / segs)) * w
  // One extra forward pass of the whole net per reverse sweep.
  const extraCheckpoint = m * (mid * w * w + w * n)
  return { forward, reverse, memForward, memReverse, memCheckpoint, extraCheckpoint }
}

/** Build the actual chain with all-ones entries and count multiply-adds in both orders (used by tests). */
export function countProducts(n: number, m: number, w: number, k: number): { forward: number; reverse: number } {
  const shapes: [number, number][] = []
  for (let i = 1; i <= k; i++) shapes.push([i === k ? m : w, i === 1 ? n : w])
  // forward order: ((J_k ... J_2) J_1) built from the right
  let acc = shapes[0]
  let fwd = 0
  for (let i = 1; i < k; i++) {
    fwd += shapes[i][0] * shapes[i][1] * acc[1]
    acc = [shapes[i][0], acc[1]]
  }
  let rev = 0
  let accL = shapes[k - 1]
  for (let i = k - 2; i >= 0; i--) {
    rev += accL[0] * accL[1] * shapes[i][1]
    accL = [accL[0], shapes[i][1]]
  }
  return { forward: fwd, reverse: rev }
}

export const sci = (x: number): string => {
  if (x === 0) return '0'
  if (x < 1000) return String(Math.round(x))
  const e = Math.floor(Math.log10(x))
  return `${(x / 10 ** e).toFixed(1)}e${e}`
}
