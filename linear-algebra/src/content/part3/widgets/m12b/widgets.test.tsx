import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { LowRankImage } from './LowRankImage'
import { NullVector } from './NullVector'
import { PinvNoise } from './PinvNoise'
import { KabschFig } from './figures'
import { kabschScene } from './m12bMath'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.innerHTML

afterEach(cleanup)

describe('lesson 12B widgets', () => {
  it('LowRankImage: Step, slider and image select change the picture', { timeout: 30000 }, () => {
    const { container } = wrap(<LowRankImage />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Rank k'), { target: { value: '12' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Image'), { target: { value: 'noise' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('PinvNoise: Step, noise and cutoff change the picture', () => {
    const { container } = wrap(<PinvNoise />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Noise in b'), { target: { value: '0.03' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText(/Cutoff exponent/), { target: { value: '-2' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('NullVector: Step, angle, noise and toggle change the picture', () => {
    const { container } = wrap(<NullVector />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Angle of h'), { target: { value: '120' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Noise'), { target: { value: '0.4' } })
    expect(snapshot(container)).not.toBe(m2)
    const m3 = snapshot(container)
    fireEvent.click(screen.getByLabelText('Show the SVD answer'))
    expect(snapshot(container)).not.toBe(m3)
  })
  it('KabschFig renders and recovers about 40 degrees', () => {
    const { container } = wrap(<KabschFig />)
    expect(container.querySelectorAll('svg').length).toBe(1)
    expect(Math.abs(kabschScene().angleDeg - 40)).toBeLessThan(5)
  })
})
