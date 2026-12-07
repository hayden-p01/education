import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { LineFit } from './LineFit'
import { NearlyParallel } from './NearlyParallel'
import { CostOfAMiss } from './figures'
import { TwoViews } from './TwoViews'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 07 widgets', () => {
  it('LineFit: Step, degree, loss and slider change the picture', () => {
    const { container } = wrap(<LineFit />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Degree'), { target: { value: '3' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Loss'), { target: { value: 'huber' } })
    expect(snapshot(container)).not.toBe(m2)
    const m3 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Height of last point'), { target: { value: '2' } })
    expect(snapshot(container)).not.toBe(m3)
  })
  it('NearlyParallel: Step, angle and nudge change the picture', () => {
    const { container } = wrap(<NearlyParallel />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Nudge of b (in the plane)'), { target: { value: '0.2' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.click(screen.getByLabelText('Show the nudged fit'))
    expect(snapshot(container)).not.toBe(m2)
  })
  it('TwoViews: sliders, sweep and Best fit change both views', () => {
    const { container } = wrap(<TwoViews />)
    const before = container.innerHTML
    fireEvent.change(screen.getByLabelText('Slope m'), { target: { value: '0.2' } })
    expect(container.innerHTML).not.toBe(before)
    expect(container.querySelector('.readout')!.textContent).toContain('Not the best fit')
    fireEvent.click(screen.getByRole('button', { name: /Best fit/ }))
    expect(container.querySelector('.readout')!.textContent).toContain('Best fit: Aᵀ(b - Ax) is zero')
    expect(container.querySelectorAll('svg').length).toBe(2)
    const m1 = container.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.innerHTML).not.toBe(m1)
  })
  it('static figures render', () => {
    const { container } = wrap(<CostOfAMiss />)
    expect(container.querySelectorAll('svg').length).toBe(1)
  })
})
