/** Reading an einsum string against operand shapes. Pure math, no React. */

export type EinsumLetter = { ch: string; size: number; kept: boolean }

export type EinsumInfo = {
  inputs: string[]
  output: string
  letters: EinsumLetter[]
  outShape: number[]
  /** Multiply-adds: the product of every letter size. */
  cost: number
  error: string | null
}

const fail = (inputs: string[], output: string, error: string): EinsumInfo => ({ inputs, output, letters: [], outShape: [], cost: 0, error })

/** Parse "(3, 4); (4,)" into shapes, one per operand. */
export function parseShapes(text: string): number[][] | null {
  const out: number[][] = []
  for (const part of text.split(';')) {
    const t = part.trim().replace(/^\(/, '').replace(/\)$/, '').trim()
    const nums = t === '' ? [] : t.split(',').map((p) => p.trim()).filter((p) => p !== '')
    if (!nums.every((p) => /^\d+$/.test(p))) return null
    out.push(nums.map(Number))
  }
  return out
}

export function analyzeEinsum(eq: string, shapes: number[][]): EinsumInfo {
  const clean = eq.replace(/\s+/g, '')
  const [lhs, rhs] = clean.split('->')
  const inputs = lhs.split(',')
  if (!/^[a-z,]*$/.test(lhs) || (rhs !== undefined && !/^[a-z]*$/.test(rhs))) return fail(inputs, rhs ?? '', 'Use lowercase letters, commas and one arrow.')
  if (inputs.length !== shapes.length) return fail(inputs, rhs ?? '', `The equation has ${inputs.length} operands but ${shapes.length} shapes were given.`)
  const sizes = new Map<string, number>()
  const counts = new Map<string, number>()
  for (let k = 0; k < inputs.length; k++) {
    if (inputs[k].length !== shapes[k].length) return fail(inputs, rhs ?? '', `Operand ${k + 1} has ${inputs[k].length} letters but ${shapes[k].length} axes.`)
    for (let j = 0; j < inputs[k].length; j++) {
      const ch = inputs[k][j]
      const d = shapes[k][j]
      counts.set(ch, (counts.get(ch) ?? 0) + 1)
      if (sizes.has(ch) && sizes.get(ch) !== d) return fail(inputs, rhs ?? '', `Letter ${ch} is ${sizes.get(ch)} on one axis and ${d} on another.`)
      sizes.set(ch, d)
    }
  }
  const output = rhs ?? [...counts.entries()].filter(([, c]) => c === 1).map(([ch]) => ch).sort().join('')
  for (const ch of output) if (!sizes.has(ch)) return fail(inputs, output, `Output letter ${ch} appears in no input.`)
  const order: string[] = []
  for (const s of inputs) for (const ch of s) if (!order.includes(ch)) order.push(ch)
  const letters = order.map((ch) => ({ ch, size: sizes.get(ch) as number, kept: output.includes(ch) }))
  return {
    inputs,
    output,
    letters,
    outShape: [...output].map((ch) => sizes.get(ch) as number),
    cost: letters.reduce((p, l) => p * l.size, 1),
    error: null,
  }
}

export type EinsumPreset = { value: string; label: string; eq: string; shapes: string; at: string }

export const EINSUM_PRESETS: EinsumPreset[] = [
  { value: 'Ax', label: 'y = Ax', eq: 'ij,j->i', shapes: '(3, 4); (4,)', at: 'A @ x' },
  { value: 'AB', label: 'AB', eq: 'ik,kj->ij', shapes: '(2, 3); (3, 5)', at: 'A @ B' },
  { value: 'inner', label: 'u^T v', eq: 'i,i->', shapes: '(4,); (4,)', at: 'u @ v' },
  { value: 'outer', label: 'u v^T', eq: 'i,j->ij', shapes: '(3,); (4,)', at: 'u[:, None] * v[None, :]' },
  { value: 'trace', label: 'trace(A)', eq: 'ii->', shapes: '(4, 4)', at: 'np.trace(A)' },
  { value: 'gram', label: 'X^T X', eq: 'ni,nj->ij', shapes: '(10, 3); (10, 3)', at: 'X.T @ X' },
  { value: 'quad', label: 'x^T A x per sample', eq: 'ni,ij,nj->n', shapes: '(10, 3); (3, 3); (10, 3)', at: '((X @ A) * X).sum(-1)' },
  { value: 'linear', label: 'X W^T (nn.Linear)', eq: 'ni,oi->no', shapes: '(32, 8); (5, 8)', at: 'X @ W.T' },
  { value: 'attn', label: 'attention scores', eq: 'bhqd,bhkd->bhqk', shapes: '(2, 4, 6, 8); (2, 4, 7, 8)', at: 'Q @ K.transpose(-2, -1)' },
]
