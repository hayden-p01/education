import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { CurveFitStepper } from './CurveFitStepper'
import { DampingDial } from './DampingDial'
import { BaSparsityFig } from './figures'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 16B widgets', () => {
  it('CurveFitStepper: Step, method and start sliders change the picture', () => {
    const { container } = wrap(<CurveFitStepper />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    const s1 = snapshot(container)
    expect(s1).not.toBe(before)
    fireEvent.change(screen.getByLabelText('Method'), { target: { value: 'lm' } })
    const s2 = snapshot(container)
    expect(s2).not.toBe(s1)
    expect(container.querySelector('.readout')!.textContent).toContain('Levenberg-Marquardt')
    fireEvent.change(screen.getByLabelText('Start a'), { target: { value: '2.5' } })
    expect(snapshot(container)).not.toBe(s2)
    const s3 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Start b'), { target: { value: '-1' } })
    expect(snapshot(container)).not.toBe(s3)
  })
  it('DampingDial: Step and both sliders change the picture', () => {
    const { container } = wrap(<DampingDial />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    const s1 = snapshot(container)
    expect(s1).not.toBe(before)
    fireEvent.change(screen.getByLabelText('log10 of damping λ'), { target: { value: '2' } })
    const s2 = snapshot(container)
    expect(s2).not.toBe(s1)
    fireEvent.change(screen.getByLabelText('Singular-value ratio σ1/σ2'), { target: { value: '1' } })
    expect(snapshot(container)).not.toBe(s2)
  })
  it('static figure renders', () => {
    const { container } = wrap(<BaSparsityFig />)
    expect(container.querySelectorAll('svg').length).toBe(1)
  })
})
