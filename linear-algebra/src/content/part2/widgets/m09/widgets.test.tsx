import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { BasisPath } from './BasisPath'
import { FramesPlayground } from './FramesPlayground'
import { SameMap } from './SameMap'
import { DctBasisFig } from './figures'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 09 widgets', () => {
  it('BasisPath: Step and the basis menus change the picture', () => {
    const { container } = wrap(<BasisPath />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Basis B'), { target: { value: 'parallel' } })
    expect(snapshot(container)).not.toBe(mid)
  })
  it('SameMap: Step, tilt and map change the readout', () => {
    const { container } = wrap(<SameMap />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText(/Extra tilt/), { target: { value: '20' } })
    expect(snapshot(container)).not.toBe(mid)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Map'), { target: { value: 'rotation' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('FramesPlayground: Step, heading and wrong-guess toggle change the picture', () => {
    const { container } = wrap(<FramesPlayground />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Camera heading'), { target: { value: '40' } })
    expect(snapshot(container)).not.toBe(mid)
    const m2 = snapshot(container)
    fireEvent.click(screen.getByLabelText(/wrong guess/))
    expect(snapshot(container)).not.toBe(m2)
  })
  it('DCT figure renders', () => {
    const { container } = wrap(<DctBasisFig />)
    expect(container.querySelectorAll('svg').length).toBe(1)
  })
})
