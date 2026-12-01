export type Op = 'match' | 'swap' | 'sub' | 'extra' | 'missing'
export type Step = { op: Op; i: number; j: number } // i: observed index (1-based end), j: planned index

/**
 * Edit distance with transposition (optimal string alignment) between an observed and a planned SKU sequence.
 * Cell D[i][j] is the cost of aligning the first i observed items with the first j planned ones.
 * Steps cost 1: substitute, extra observed item (insert), missing planned item (delete), swap of two neighbours.
 */
export function alignTable(obs: string[], plan: string[]): number[][] {
  const n = obs.length
  const m = plan.length
  const D = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)))
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const sub = D[i - 1][j - 1] + (obs[i - 1] === plan[j - 1] ? 0 : 1)
      let v = Math.min(sub, D[i - 1][j] + 1, D[i][j - 1] + 1)
      if (i > 1 && j > 1 && obs[i - 1] === plan[j - 2] && obs[i - 2] === plan[j - 1]) v = Math.min(v, D[i - 2][j - 2] + 1)
      D[i][j] = v
    }
  return D
}

/** Trace back from D[n][m]. Preference at ties: match, swap, extra/missing, then substitute. Returned in reading order. */
export function traceback(D: number[][], obs: string[], plan: string[]): Step[] {
  let i = obs.length
  let j = plan.length
  const out: Step[] = []
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && obs[i - 1] === plan[j - 1] && D[i][j] === D[i - 1][j - 1]) {
      out.push({ op: 'match', i, j })
      i--
      j--
    } else if (i > 1 && j > 1 && obs[i - 1] === plan[j - 2] && obs[i - 2] === plan[j - 1] && D[i][j] === D[i - 2][j - 2] + 1) {
      out.push({ op: 'swap', i, j })
      i -= 2
      j -= 2
    } else if (i > 0 && D[i][j] === D[i - 1][j] + 1) {
      out.push({ op: 'extra', i, j })
      i--
    } else if (j > 0 && D[i][j] === D[i][j - 1] + 1) {
      out.push({ op: 'missing', i, j })
      j--
    } else {
      out.push({ op: 'sub', i, j })
      i--
      j--
    }
  }
  return out.reverse()
}

export type Scenario = { name: string; obs: string[]; plan: string[] }
export const SCENARIOS: Scenario[] = [
  {
    name: 'swap, extra and missing',
    plan: ['COLA', 'COLA', 'ZERO', 'OJ', 'APPL', 'CHIP', 'BBQ', 'SOAP'],
    obs: ['COLA', 'COLA', 'ZERO', 'APPL', 'OJ', 'MINT', 'CHIP', 'SOAP'],
  },
  {
    name: 'one product missing mid-row',
    plan: ['COLA', 'ZERO', 'OJ', 'APPL', 'CHIP', 'BBQ', 'SOAP', 'TEA'],
    obs: ['COLA', 'ZERO', 'APPL', 'CHIP', 'BBQ', 'SOAP', 'TEA'],
  },
  {
    name: 'wrong product (substitution)',
    plan: ['COLA', 'ZERO', 'OJ', 'APPL', 'CHIP', 'BBQ', 'SOAP', 'TEA'],
    obs: ['COLA', 'ZERO', 'OJ', 'APPL', 'CHIP', 'TEA', 'SOAP', 'TEA'],
  },
]
