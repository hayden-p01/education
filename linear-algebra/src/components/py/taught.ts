// "Only tools already taught": which NumPy names each lesson introduces. A notebook may use a name only if it is
// in BASELINE or introduced by its own lesson or an earlier one (order from the route registry).
// Lesson writers: add a name here in the lesson that first teaches it, written as it appears in code, e.g. 'np.linalg.solve'.

/** General NumPy the learner already knows. */
export const BASELINE: readonly string[] = [
  'np.array', 'np.zeros', 'np.ones', 'np.eye', 'np.arange', 'np.linspace', 'np.round', 'np.allclose', 'np.isclose',
  'np.array_equal', 'np.stack', 'np.column_stack', 'np.concatenate', 'np.random.default_rng', 'np.abs', 'np.sqrt',
  'np.sin', 'np.cos', 'np.pi', 'np.uint8', 'np.float32', 'np.float64', 'np.mean', 'np.sum', 'np.max', 'np.min',
  'np.maximum', 'np.minimum', 'np.clip', 'np.set_printoptions',
]

/** Route -> NumPy names that lesson introduces. Fill in as lessons are migrated. */
export const INTRODUCES: Record<string, string[]> = {
  '/course/00-the-map': [], // unmigrated
  '/course/01-vectors-and-spaces': [],
  '/course/02-matrix-as-function': ['np.diag'],
  '/course/02t-arrays-and-tensors': ['np.einsum', 'np.shares_memory', 'np.ascontiguousarray'],
  '/course/03-determinant': ['np.linalg.det', 'np.linalg.slogdet', 'np.linalg.cond', 'np.prod', 'np.roll', 'np.log', 'np.log10', 'np.sign'],
  '/course/04-solving-ax-b': ['np.linalg.solve', 'np.linalg.inv', 'np.linalg.matrix_rank', 'np.linalg.LinAlgError', 'np.indices', 'np.tril', 'np.triu'],
  '/course/05a-column-and-null-space': [],
  '/course/05b-four-subspaces': [],
  '/course/06-dot-products-and-projection': ['np.linalg.norm', 'np.outer', 'np.arccos', 'np.degrees', 'np.std', 'np.argmax', 'np.trace'],
  '/course/07-least-squares': ['np.linalg.lstsq', 'np.median', 'np.argmin'],
  '/course/08-orthogonal-matrices': ['np.linalg.qr', 'np.radians'],
  '/course/09-change-of-basis': ['np.linalg.matrix_power'],
}

/** Module aliases scanned for: `np.name`, `np.linalg.name`, `np.random.name`, `np.fft.name`. */
const NAME = /\bnp\.((?:linalg|random|fft)\.)?([A-Za-z_]\w*)/g

/** Every NumPy name used in `code`, like 'np.linalg.solve', in order of first use. */
export function numpyNames(code: string): string[] {
  const found: string[] = []
  for (const m of code.matchAll(NAME)) {
    const name = `np.${m[1] ?? ''}${m[2]}`
    if (!found.includes(name)) found.push(name)
  }
  return found
}

/** Imports that Pyodide (core + numpy only) cannot satisfy. */
export const FORBIDDEN = /\b(?:import|from)\s+(?:torch|cv2|scipy|matplotlib|PIL|sklearn|pandas)\b|\bmatplotlib\b/

/** Names a notebook of lesson `lessonIndex` may use, given the ordered list of lesson routes. */
export function allowedNames(order: string[], lesson: string): Set<string> | null {
  const i = order.indexOf(lesson)
  if (i < 0) return null
  const out = new Set(BASELINE)
  for (const route of order.slice(0, i + 1)) for (const n of INTRODUCES[route] ?? []) out.add(n)
  return out
}

/** Names in `code` that are not yet taught. */
export function untaught(code: string, allowed: Set<string>): string[] {
  return numpyNames(code).filter((n) => !allowed.has(n))
}
