/** The broadcasting rule applied to two explicit shapes. Pure math, no React. */

export type AxisStatus = 'equal' | 'stretch-a' | 'stretch-b' | 'pad-a' | 'pad-b' | 'error'

export type AxisRow = {
  a: number | null
  b: number | null
  status: AxisStatus
  out: number | null
}

export type BroadcastResult = { rows: AxisRow[]; ok: boolean; result: number[] | null }

/** Parse "(8,)", "8, 1", "(5, 1, 4)" or "()". Returns null for anything else. */
export function parseShape(text: string): number[] | null {
  const t = text.trim().replace(/^\(/, '').replace(/\)$/, '').trim()
  if (t === '') return []
  const parts = t.split(',').map((p) => p.trim())
  if (parts[parts.length - 1] === '') parts.pop()
  const out: number[] = []
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null
    const n = Number(p)
    if (n < 1 || n > 999) return null
    out.push(n)
  }
  return out
}

export function formatShape(s: number[]): string {
  return s.length === 1 ? `(${s[0]},)` : `(${s.join(', ')})`
}

/** Align from the right; rows are returned left to right. */
export function broadcast(a: number[], b: number[]): BroadcastResult {
  const n = Math.max(a.length, b.length)
  const rows: AxisRow[] = []
  for (let c = 0; c < n; c++) {
    const ia = c - (n - a.length)
    const ib = c - (n - b.length)
    const x = ia >= 0 ? a[ia] : null
    const y = ib >= 0 ? b[ib] : null
    let status: AxisStatus
    let out: number | null
    if (x === null) [status, out] = ['pad-a', y]
    else if (y === null) [status, out] = ['pad-b', x]
    else if (x === y) [status, out] = ['equal', x]
    else if (x === 1) [status, out] = ['stretch-a', y]
    else if (y === 1) [status, out] = ['stretch-b', x]
    else [status, out] = ['error', null]
    rows.push({ a: x, b: y, status, out })
  }
  const ok = rows.every((r) => r.status !== 'error')
  return { rows, ok, result: ok ? rows.map((r) => r.out as number) : null }
}

export const prod = (s: number[]) => s.reduce((p, d) => p * d, 1)

export const STATUS_TEXT: Record<AxisStatus, string> = {
  equal: 'equal',
  'stretch-a': 'A stretches',
  'stretch-b': 'B stretches',
  'pad-a': 'A has no axis',
  'pad-b': 'B has no axis',
  error: 'error',
}

export const BROADCAST_PRESETS: { value: string; label: string; a: string; b: string }[] = [
  { value: 'bug', label: 'Silent bug: (8,) and (8, 1)', a: '(8,)', b: '(8, 1)' },
  { value: 'bias', label: 'Bias: (32, 10) and (10,)', a: '(32, 10)', b: '(10,)' },
  { value: 'col', label: 'Column scale: (3, 4) and (3, 1)', a: '(3, 4)', b: '(3, 1)' },
  { value: 'pair', label: 'Pairwise: (5, 1, 4) and (1, 3, 4)', a: '(5, 1, 4)', b: '(1, 3, 4)' },
  { value: 'mean', label: 'Image mean: (1, 3, 224, 224) and (3, 1, 1)', a: '(1, 3, 224, 224)', b: '(3, 1, 1)' },
  { value: 'err', label: 'Error: (4, 3) and (4,)', a: '(4, 3)', b: '(4,)' },
]
