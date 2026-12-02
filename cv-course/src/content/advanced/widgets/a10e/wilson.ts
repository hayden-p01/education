/** Wilson score interval and trial-count helpers for success rates. */

export function wilson(k: number, n: number, z = 1.96): [number, number] {
  const p = k / n
  const d = 1 + (z * z) / n
  const c = (p + (z * z) / (2 * n)) / d
  const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d
  return [c - h, c + h]
}

/** Binomial pmf for k = 0..n, computed in log space. */
export function binomPmf(n: number, p: number): number[] {
  const lf = [0]
  for (let i = 1; i <= n; i++) lf.push(lf[i - 1] + Math.log(i))
  const out: number[] = []
  for (let k = 0; k <= n; k++) {
    if (p <= 0) out.push(k === 0 ? 1 : 0)
    else if (p >= 1) out.push(k === n ? 1 : 0)
    else out.push(Math.exp(lf[n] - lf[k] - lf[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p)))
  }
  return out
}

/** Probability that policy B's observed rate is strictly above A's, with ties split evenly, when both run n trials. */
export function probBObservedBetter(n: number, pA: number, pB: number): number {
  const a = binomPmf(n, pA)
  const b = binomPmf(n, pB)
  let cdfA = 0
  let out = 0
  for (let k = 0; k <= n; k++) {
    out += b[k] * (cdfA + 0.5 * a[k])
    cdfA += a[k]
  }
  return out
}

/** Trials per policy for a two-sided 5 percent test with 80 percent power (normal approximation). */
export function trialsNeeded(p1: number, p2: number): number {
  const za = 1.96
  const zb = 0.8416
  const q = (p1 + p2) / 2
  const num = za * Math.sqrt(2 * q * (1 - q)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))
  return Math.ceil(num ** 2 / (p1 - p2) ** 2)
}
