import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { GradcheckLab } from './GradcheckLab'
import { ShapeChecker } from './ShapeChecker'
import { WeightGradientExplorer } from './WeightGradientExplorer'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 15A widgets', () => {
  it('WeightGradientExplorer: Step, slider, mode and entry change the picture', () => {
    const { container } = wrap(<WeightGradientExplorer />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('g₂ = ∂L/∂y₂'), { target: { value: '1.5' } })
    expect(snapshot(container)).not.toBe(m1)
    fireEvent.change(screen.getByLabelText('Mode'), { target: { value: 'batch' } })
    const m2 = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(m2)
    const m3 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Entry to nudge'), { target: { value: '3' } })
    expect(snapshot(container)).not.toBe(m3)
  })
  it('ShapeChecker: Step and formula choice change the verdicts', () => {
    const { container } = wrap(<ShapeChecker />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('W.grad ='), { target: { value: '0' } })
    expect(snapshot(container)).not.toBe(m1)
    expect(container.querySelector('.readout')!.textContent).toContain('[ok]')
  })
  it('GradcheckLab: Step, float32 and the bug toggle change the curve', () => {
    const { container } = wrap(<GradcheckLab />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.click(screen.getByLabelText('float32 arithmetic'))
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.click(screen.getByLabelText('Plant a 1% bug in the gradient'))
    expect(snapshot(container)).not.toBe(m2)
  })
})
