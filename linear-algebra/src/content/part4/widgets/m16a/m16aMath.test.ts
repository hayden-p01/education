import { describe, expect, it } from 'vitest'
import {
  classify, contraction, dwF, dwGdRun, dwGrad, dwHess, dwNewtonRun, fQuad, gdPath, gdStep, newtonPath, newtonStep, stepsToShrink, symEig, valleyHessian,
} from './m16aMath'

describe('m16a math', () => {
  it('hand example: H = [[5,3],[3,5]] has eigenvalues 2 and 8; gradient step and Newton step from (2,0)', () => {
    const H = [5, 3, 3, 5] as const
    const e = symEig(H)
    expect(e.values[0]).toBeCloseTo(2, 9)
    expect(e.values[1]).toBeCloseTo(8, 9)
    const g: [number, number] = [10, 6]
    const gd: [number, number] = [2 - 0.2 * g[0], 0 - 0.2 * g[1]]
    expect(gd[0]).toBeCloseTo(0, 9)
    expect(gd[1]).toBeCloseTo(-1.2, 9)
    expect(fQuad(H, gd)).toBeCloseTo(3.6, 9)
    const d = newtonStep(g, H)!
    expect(d[0]).toBeCloseTo(-2, 9)
    expect(d[1]).toBeCloseTo(0, 9)
  })
  it('double well: Hessian matches finite differences, saddle at origin, minima near x = +-1.03', () => {
    const [x, y] = [0.7, -0.4]
    const h = 1e-5
    const gx = (dwF(x + h, y) - dwF(x - h, y)) / (2 * h)
    expect(dwGrad(x, y)[0]).toBeCloseTo(gx, 6)
    const hxx = (dwGrad(x + h, y)[0] - dwGrad(x - h, y)[0]) / (2 * h)
    expect(dwHess(x, y)[0]).toBeCloseTo(hxx, 6)
    expect(classify(symEig(dwHess(0, 0)).values)).toBe('saddle')
    expect(classify(symEig(dwHess(1.0308, -0.2577)).values)).toBe('bowl')
  })
  it('valley: best fixed step contracts by (k-1)/(k+1); Newton lands in one step', () => {
    for (const kappa of [1, 10, 100]) {
      const H = valleyHessian(kappa)
      const rho = contraction(kappa, gdStep(kappa, 'best'))
      expect(rho).toBeCloseTo((kappa - 1) / (kappa + 1), 9)
      const nt = newtonPath(H, [-2.2, 1.3], 2)
      expect(Math.hypot(nt[1][0], nt[1][1])).toBeLessThan(1e-9)
    }
    expect(stepsToShrink(99 / 101, 1e-6)).toBe(691)
    const H = valleyHessian(100)
    const gd = gdPath(H, [-2.2, 1.3], gdStep(100, 'best'), 40)
    expect(fQuad(H, gd[40])).toBeLessThan(fQuad(H, gd[0]))
    expect(gdStep(100, 'edge') * 100).toBeLessThan(2)
  })
  it('Newton from between the wells heads for the saddle with uphill steps; near a well it converges', () => {
    const a = dwNewtonRun([0.3, 0.5], 8)
    expect(a[0].kind).toBe('saddle')
    expect(Math.hypot(...a[8].p)).toBeLessThan(1e-6)
    expect(a.some((r) => r.uphill === true)).toBe(true)
    expect(dwNewtonRun([1.4, 0.3], 8)[8].p[0]).toBeCloseTo(1.0308, 3)
    expect(dwNewtonRun([-1.8, 0.9], 8)[8].p[0]).toBeCloseTo(-1.0308, 3)
    const d = dwGdRun([-1.8, 0.9], 8)
    expect(dwF(d[8][0], d[8][1])).toBeLessThan(dwF(-1.8, 0.9))
  })
})
