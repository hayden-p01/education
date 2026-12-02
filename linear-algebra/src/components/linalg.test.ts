import { describe, expect, it } from 'vitest'
import { apply, det, eig2, fmt, fromColumns, inverse, mul, rotation, svd2, transpose, type Mat2 } from './linalg'

const close = (a: Mat2, b: Mat2, tol = 1e-9) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i], -Math.log10(tol)))

const SAMPLES: Mat2[] = [
  [2, 1, 0, 1],
  [1, 2, 3, 4],
  [0, -1, 1, 0],
  [1, 2, 2, 4],
  [-1, 0.5, 0.3, 2],
  [3, 0, 0, -2],
  [0, 0, 0, 0],
  [1, 1, 0, 1],
]

describe('linalg', () => {
  it('columns are where the basis vectors land', () => {
    const m = fromColumns([2, 1], [-1, 3])
    expect(apply(m, [1, 0])).toEqual([2, 1])
    expect(apply(m, [0, 1])).toEqual([-1, 3])
  })
  it('mul is composition: (AB)v = A(Bv)', () => {
    const a: Mat2 = [1, 2, 3, 4]
    const b: Mat2 = [0, -1, 1, 0]
    const v = [0.3, -1.7] as const
    const left = apply(mul(a, b), v)
    const right = apply(a, apply(b, v))
    expect(left[0]).toBeCloseTo(right[0])
    expect(left[1]).toBeCloseTo(right[1])
  })
  it('det of a product is the product of dets', () => {
    expect(det(mul([1, 2, 3, 4], [2, 1, 0, 1]))).toBeCloseTo(det([1, 2, 3, 4]) * det([2, 1, 0, 1]))
  })
  it('inverse undoes the map and is null when singular', () => {
    close(mul(inverse([1, 2, 3, 4])!, [1, 2, 3, 4]), [1, 0, 0, 1])
    expect(inverse([1, 2, 2, 4])).toBeNull()
  })
  it('svd2 reconstructs M with orthogonal factors and sorted non-negative values', () => {
    for (const m of SAMPLES) {
      const { U, s, Vt, theta, phi, s2signed } = svd2(m)
      close(mul(mul(U, [s[0], 0, 0, s[1]]), Vt), m)
      close(mul(transpose(U), U), [1, 0, 0, 1])
      close(mul(Vt, transpose(Vt)), [1, 0, 0, 1])
      expect(s[0]).toBeGreaterThanOrEqual(s[1] - 1e-12)
      expect(s[1]).toBeGreaterThanOrEqual(0)
      close(mul(mul(rotation(phi), [s[0], 0, 0, s2signed]), rotation(theta)), m)
      expect(Math.sign(s2signed) * s[0] * s[1]).toBeCloseTo(det(m))
    }
  })
  it('eig2 finds real, defective and complex cases', () => {
    const r = eig2([2, 1, 1, 2])
    expect(r.kind).toBe('real')
    if (r.kind === 'real') {
      expect(r.values[0]).toBeCloseTo(3)
      expect(r.values[1]).toBeCloseTo(1)
      const v = r.vectors![0]
      const av = apply([2, 1, 1, 2], v)
      expect(av[0]).toBeCloseTo(3 * v[0])
      expect(av[1]).toBeCloseTo(3 * v[1])
    }
    const shear = eig2([1, 1, 0, 1])
    expect(shear.kind === 'real' && shear.vectors).toBeNull()
    const rot = eig2(rotation(Math.PI / 6))
    expect(rot.kind).toBe('complex')
    if (rot.kind === 'complex') expect(Math.atan2(rot.im, rot.re)).toBeCloseTo(Math.PI / 6)
  })
  it('fmt never prints negative zero', () => {
    expect(fmt(-0.0001)).toBe('0.00')
    expect(fmt(-1.234)).toBe('-1.23')
  })
})
