export const NAMES = ['A', 'B', 'C', 'D', 'E'] as const
export const N = 5

/** links[i][j] is true when page i links to page j. */
export type Links = boolean[][]

export const DEFAULT_LINKS: Links = [
  [false, true, true, false, false],
  [false, false, true, false, false],
  [true, false, false, false, false],
  [false, false, true, false, true],
  [false, false, true, true, false],
]

/** Column-stochastic link matrix M (row = target, column = source). A page with no out-links spreads its rank evenly. */
export function linkMatrix(links: Links): number[][] {
  const M = Array.from({ length: N }, () => new Array<number>(N).fill(0))
  for (let j = 0; j < N; j++) {
    const outs = links[j].map((on, i) => (on && i !== j ? i : -1)).filter((i) => i >= 0)
    if (outs.length === 0) for (let i = 0; i < N; i++) M[i][j] = 1 / N
    else for (const i of outs) M[i][j] = 1 / outs.length
  }
  return M
}

/** Google matrix G = d M + (1 - d)/N * ones. */
export function googleMatrix(links: Links, d: number): number[][] {
  const M = linkMatrix(links)
  return M.map((row) => row.map((x) => d * x + (1 - d) / N))
}

export function mulVec(G: number[][], r: number[]): number[] {
  return G.map((row) => row.reduce((s, x, j) => s + x * r[j], 0))
}

export const l1 = (v: number[]): number => v.reduce((s, x) => s + Math.abs(x), 0)

/** Rank vectors r_0 .. r_n, starting from the uniform vector. */
export function iterates(G: number[][], n: number): number[][] {
  const out: number[][] = [new Array<number>(N).fill(1 / N)]
  for (let k = 0; k < n; k++) out.push(mulVec(G, out[k]))
  return out
}

/** The fixed point (eigenvector for eigenvalue 1, entries sum to 1), by iterating to convergence. */
export function stationary(G: number[][]): number[] {
  let r = new Array<number>(N).fill(1 / N)
  for (let k = 0; k < 400; k++) r = mulVec(G, r)
  return r
}

/** Page positions on a circle of radius R around (cx, cy), page A at the top. */
export function nodePos(i: number, cx: number, cy: number, R: number): [number, number] {
  const a = -Math.PI / 2 + (2 * Math.PI * i) / N
  return [cx + R * Math.cos(a), cy + R * Math.sin(a)]
}
