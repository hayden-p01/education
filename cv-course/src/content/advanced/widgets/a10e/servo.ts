/** Delayed proportional control: x[t+1] = x[t] + kappa * (r - x[t-d]), with a step target r = 1 and x = 0 at the start. */

/** Largest stable gain per frame for a delay of d frames: 2 sin(pi / (2 (2d + 1))). */
export function kappaMax(d: number): number {
  return 2 * Math.sin(Math.PI / (2 * (2 * d + 1)))
}

/** Simulated positions x[0..T]. The camera shows the position d frames ago. */
export function simulate(kappa: number, d: number, T: number): number[] {
  const x = [0]
  for (let t = 0; t < T; t++) {
    const seen = t - d >= 0 ? x[t - d] : 0
    x.push(x[t] + kappa * (1 - seen))
  }
  return x
}

type C = [number, number]
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
const sub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]]
const div = (a: C, b: C): C => {
  const n = b[0] * b[0] + b[1] * b[1]
  return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n]
}

/** Largest root modulus of z^(d+1) - z^d + kappa (Durand-Kerner). Below 1 means the loop is stable. */
export function spectralRadius(kappa: number, d: number): number {
  const n = d + 1
  const p = (z: C): C => {
    let zn: C = [1, 0]
    let zd: C = [1, 0]
    for (let i = 0; i < n; i++) {
      if (i === n - 1) zd = zn
      zn = mul(zn, z)
    }
    return [zn[0] - zd[0] + kappa, zn[1] - zd[1]]
  }
  let roots: C[] = Array.from({ length: n }, (_, k) => {
    const a = (2 * Math.PI * k) / n + 0.4
    return [0.9 * Math.cos(a), 0.9 * Math.sin(a)] as C
  })
  for (let it = 0; it < 200; it++) {
    const next = roots.map((r, i) => {
      let den: C = [1, 0]
      roots.forEach((q, j) => {
        if (j !== i) den = mul(den, sub(r, q))
      })
      return sub(r, div(p(r), den))
    })
    roots = next
  }
  return Math.max(...roots.map((r) => Math.hypot(r[0], r[1])))
}

/** Peak of x over the run, as overshoot above the target 1. */
export function overshoot(x: number[]): number {
  return Math.max(0, Math.max(...x) - 1)
}
