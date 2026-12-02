import { describe, expect, it } from 'vitest'
import { distanceToNearestMode, irreducibleMse, regressorOutput } from './twoModes'

describe('mean versus samples', () => {
  it('the regressor sits at the average of the modes', () => {
    expect(regressorOutput(2, 0.5)).toBeCloseTo(0, 12)
    expect(distanceToNearestMode(2, 0.5)).toBeCloseTo(1, 12)
  })
  it('irreducible MSE is the conditional variance', () => {
    expect(irreducibleMse(2, 0.5)).toBeCloseTo(1, 12)
    expect(irreducibleMse(1, 0.9)).toBeCloseTo(0.09, 12)
  })
})
