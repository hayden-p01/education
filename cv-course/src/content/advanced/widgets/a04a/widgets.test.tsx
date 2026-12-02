import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { EquivarianceChecker } from './EquivarianceChecker'
import { CommutingFig, FeatureTypesFig, GroupFig, RotationAxisFig } from './Figs'
import { SteerablePlayground } from './SteerablePlayground'
import { SymmetryPicker } from './SymmetryPicker'

afterEach(cleanup)
const mount = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const ro = (c: HTMLElement) => c.querySelector('.readout')!.textContent ?? ''
const sliders = (c: HTMLElement) => Array.from(c.querySelectorAll('input[type=range]'))
const selects = (c: HTMLElement) => Array.from(c.querySelectorAll('select'))

describe('04A widgets', () => {
  it('equivariance checker reacts to the layer and transform selects', () => {
    const { container } = mount(<EquivarianceChecker />)
    expect(ro(container)).toContain('verdict: equivariant')
    const [tsel, lsel] = selects(container)
    fireEvent.change(tsel, { target: { value: 'rot' } })
    expect(ro(container)).toContain('not equivariant')
    fireEvent.change(lsel, { target: { value: 'lift' } })
    expect(ro(container)).toContain('verdict: equivariant')
    expect(ro(container)).toContain('shifts the orientation channels')
  })
  it('steerable playground: angle, order and edge direction change the readout', () => {
    const { container } = mount(<SteerablePlayground />)
    expect(ro(container)).toContain('response at 0 deg')
    fireEvent.change(sliders(container)[0], { target: { value: '90' } })
    expect(ro(container)).toContain('response at 90 deg')
    expect(ro(container)).toMatch(/max difference [0-9.]+e-1[0-9]/)
    const before = ro(container)
    fireEvent.change(sliders(container)[1], { target: { value: '120' } })
    expect(ro(container)).not.toBe(before)
    fireEvent.change(selects(container)[0], { target: { value: '2' } })
    expect(ro(container)).toContain('2 times per turn')
  })
  it('symmetry picker: rotating a person by 90 degrees changes the label', () => {
    const { container } = mount(<SymmetryPicker />)
    expect(ro(container)).toContain('label is unchanged')
    fireEvent.change(sliders(container)[0], { target: { value: '90' } })
    expect(ro(container)).toContain('lying')
    expect(ro(container)).toContain('invariance would be wrong')
    fireEvent.change(selects(container)[0], { target: { value: 'food' } })
    expect(ro(container)).toContain('carbonara')
  })
  it('static figures render', () => {
    const { container } = mount(
      <>
        <CommutingFig />
        <GroupFig />
        <FeatureTypesFig />
        <RotationAxisFig />
      </>,
    )
    expect(container.querySelectorAll('svg').length).toBe(4)
  })
})
