import { I2, lerpMat, mul, type Mat2 } from '../../../../components'

export const COMPOSE_STEPS = 24

export const COMPOSE_PRESETS: { value: string; label: string; m: Mat2 }[] = [
  { value: 'rot90', label: 'Rotate 90°', m: [0, -1, 1, 0] },
  { value: 'rot30', label: 'Rotate 30°', m: [0.866, -0.5, 0.5, 0.866] },
  { value: 'shear', label: 'Shear', m: [1, 1, 0, 1] },
  { value: 'stretch', label: 'Stretch x by 2', m: [2, 0, 0, 1] },
  { value: 'half', label: 'Scale by 0.5', m: [0.5, 0, 0, 0.5] },
  { value: 'mirror', label: 'Mirror across y = x', m: [0, 1, 1, 0] },
]

/** Which preset matches `m`, else "custom". */
export function composePresetOf(m: Mat2): string {
  const hit = COMPOSE_PRESETS.find((p) => p.m.every((x, i) => Math.abs(x - m[i]) < 1e-9))
  return hit ? hit.value : 'custom'
}

/** The map that does `first`, then `second`: the product `second first`. */
export const chained = (first: Mat2, second: Mat2): Mat2 => mul(second, first)

/**
 * Matrix shown at progress s in [0, 2]: the identity morphs into `first` for s in [0, 1],
 * then `second` is morphed in on top of it for s in [1, 2].
 */
export function stageMatrix(first: Mat2, second: Mat2, s: number): Mat2 {
  const c = Math.min(2, Math.max(0, s))
  return c <= 1 ? lerpMat(I2, first, c) : mul(lerpMat(I2, second, c - 1), first)
}

/** Which matrix is acting at progress s, given which one goes first. */
export function stageName(s: number, firstName: string, secondName: string): string {
  if (s <= 0) return 'start'
  return s <= 1 ? `applying ${firstName}` : `then applying ${secondName}`
}
