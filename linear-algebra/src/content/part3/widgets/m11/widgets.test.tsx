import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { CovarianceCloud } from './CovarianceCloud'
import { QuadraticFormExplorer } from './QuadraticFormExplorer'
import { StepSizeBowl } from './StepSizeBowl'
import { RotateScaleRotate } from './figures'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.innerHTML

afterEach(cleanup)

describe('lesson 11 widgets', () => {
  it('QuadraticFormExplorer: Step, sliders and preset change the picture', () => {
    const { container } = wrap(<QuadraticFormExplorer />)
    expect(container.querySelector('.readout')!.textContent).toContain('positive definite')
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    fireEvent.change(screen.getByLabelText('Preset'), { target: { value: 'saddle' } })
    expect(container.querySelector('.readout')!.textContent).toContain('indefinite')
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('b (off-diagonal)'), { target: { value: '0.5' } })
    expect(snapshot(container)).not.toBe(mid)
  })
  it('CovarianceCloud: Step, view and spread change the picture', () => {
    const { container } = wrap(<CovarianceCloud />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('View'), { target: { value: 'chol' } })
    expect(snapshot(container)).not.toBe(mid)
    expect(container.querySelector('.readout')!.textContent).toContain('L = ')
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Spread along the short axis'), { target: { value: '1.2' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('StepSizeBowl: Step and the step-size slider change the picture', () => {
    const { container } = wrap(<StepSizeBowl />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText(/Step size/), { target: { value: '1.1' } })
    expect(snapshot(container)).not.toBe(mid)
    expect(container.querySelector('.readout')!.textContent).toContain('diverges')
  })
  it('RotateScaleRotate renders four panels', () => {
    const { container } = wrap(<RotateScaleRotate />)
    expect(container.querySelectorAll('polyline').length).toBe(4)
  })
})
