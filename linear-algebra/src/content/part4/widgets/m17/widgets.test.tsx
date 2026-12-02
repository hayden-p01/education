import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { Conditioning } from './Conditioning'
import { FloatSpacing } from './FloatSpacing'
import { EllipseFig } from './figures'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 17 widgets', () => {
  it('Conditioning: Step, sliders, direction and toggle change the picture', () => {
    const { container } = wrap(<Conditioning />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Angle between the lines'), { target: { value: '10' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Size of the nudge to b'), { target: { value: '4' } })
    expect(snapshot(container)).not.toBe(m2)
    const m3 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Direction of the nudge'), { target: { value: 'harmless' } })
    expect(snapshot(container)).not.toBe(m3)
    const m4 = snapshot(container)
    fireEvent.click(screen.getByLabelText('Show the nudged lines'))
    expect(snapshot(container)).not.toBe(m4)
  })
  it('FloatSpacing: Step, format, magnitude and typed value change the picture', () => {
    const { container } = wrap(<FloatSpacing />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Format'), { target: { value: 'float16' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText(/Magnitude/), { target: { value: '3' } })
    expect(snapshot(container)).not.toBe(m2)
    const m3 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Add this to the magnitude'), { target: { value: '5' } })
    expect(snapshot(container)).not.toBe(m3)
  })
  it('FloatSpacing: float32 cannot see 1e-8 added to 1', () => {
    const { container } = wrap(<FloatSpacing />)
    fireEvent.change(screen.getByLabelText('Add this to the magnitude'), { target: { value: '1e-8' } })
    expect(container.querySelector('.readout')!.textContent).toContain('changed nothing')
  })
  it('static figure renders', () => {
    const { container } = wrap(<EllipseFig />)
    expect(container.querySelectorAll('svg').length).toBe(1)
  })
})
