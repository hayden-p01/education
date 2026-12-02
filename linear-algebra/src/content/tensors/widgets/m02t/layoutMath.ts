/** Memory layout of a 3x4 tensor under common operations. Pure math, no React. */

export type LayoutOp = 'base' | 'reshape' | 'transpose' | 'slice' | 'tview' | 'treshape' | 'tcontig'

export type Layout = {
  op: LayoutOp
  code: string
  shape: number[]
  strides: number[]
  offset: number
  /** The flat buffer the tensor reads (the original one, or a fresh copy). */
  buffer: number[]
  copied: boolean
  contiguous: boolean
  /** True when the PyTorch call raises an error (the layout shown is the input tensor). */
  error: boolean
  note: string
}

export const BASE_SHAPE = [3, 4]
export const BASE_BUFFER = Array.from({ length: 12 }, (_, i) => i)

export const OP_OPTIONS: { value: LayoutOp; label: string }[] = [
  { value: 'base', label: 'x  (the original)' },
  { value: 'reshape', label: 'x.reshape(4, 3)' },
  { value: 'transpose', label: 'x.T' },
  { value: 'slice', label: 'x[:, ::2]' },
  { value: 'tview', label: 'x.T.view(12)' },
  { value: 'treshape', label: 'x.T.reshape(12)' },
  { value: 'tcontig', label: 'x.T.contiguous()' },
]

/** Row-major strides for a shape. */
export function rowMajorStrides(shape: number[]): number[] {
  const s: number[] = new Array(shape.length).fill(1)
  for (let j = shape.length - 2; j >= 0; j--) s[j] = s[j + 1] * shape[j + 1]
  return s
}

/** True when the strides are the row-major strides (axes of size 1 are ignored). */
export function isContiguous(shape: number[], strides: number[]): boolean {
  const want = rowMajorStrides(shape)
  return shape.every((d, j) => d === 1 || strides[j] === want[j])
}

/** Buffer position of an index: offset plus the sum of index times stride. */
export function offsetOf(index: number[], strides: number[], offset = 0): number {
  return index.reduce((acc, i, j) => acc + i * strides[j], offset)
}

/** All indices of a shape in row-major order. */
export function indices(shape: number[]): number[][] {
  let out: number[][] = [[]]
  for (const d of shape) out = out.flatMap((p) => Array.from({ length: d }, (_, i) => [...p, i]))
  return out
}

export function makeLayout(op: LayoutOp): Layout {
  const T = { shape: [4, 3], strides: [1, 4] }
  const base = (o: Partial<Layout> & { shape: number[]; strides: number[]; code: string; note: string }): Layout => ({
    op,
    offset: 0,
    buffer: BASE_BUFFER,
    copied: false,
    error: false,
    contiguous: isContiguous(o.shape, o.strides),
    ...o,
  })
  switch (op) {
    case 'base':
      return base({ code: 'x', shape: [3, 4], strides: [4, 1], note: 'torch.arange(12).reshape(3, 4)' })
    case 'reshape':
      return base({ code: 'x.reshape(4, 3)', shape: [4, 3], strides: [3, 1], note: 'A view: same buffer, new shape and strides.' })
    case 'transpose':
      return base({ code: 'x.T', shape: T.shape, strides: T.strides, note: 'A view: only the strides were swapped.' })
    case 'slice':
      return base({ code: 'x[:, ::2]', shape: [3, 2], strides: [4, 2], note: 'A view: every second column, so it skips cells.' })
    case 'tview':
      return base({ code: 'x.T.view(12)', shape: T.shape, strides: T.strides, error: true, note: 'RuntimeError: the strides of x.T cannot be merged into one axis. Layout shown is x.T.' })
    case 'treshape': {
      const buffer = indices(T.shape).map((ix) => BASE_BUFFER[offsetOf(ix, T.strides)])
      return base({ code: 'x.T.reshape(12)', shape: [12], strides: [1], buffer, copied: true, note: 'A copy: the elements were rewritten in the order x.T reads them.' })
    }
    case 'tcontig': {
      const buffer = indices(T.shape).map((ix) => BASE_BUFFER[offsetOf(ix, T.strides)])
      return base({ code: 'x.T.contiguous()', shape: [4, 3], strides: [3, 1], buffer, copied: true, note: 'A copy: a fresh row-major buffer holding the transpose.' })
    }
  }
}

/** The buffer cells this layout reads. */
export function readCells(l: Layout): number[] {
  return indices(l.shape).map((ix) => offsetOf(ix, l.strides, l.offset))
}
