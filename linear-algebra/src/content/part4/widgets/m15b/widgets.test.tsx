import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { BackpropStepper } from './BackpropStepper'
import { CostCounter } from './CostCounter'
import { GraphFig, OrderFig } from './figures'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 15B widgets', () => {
  it('BackpropStepper: Step, sliders and the bias select change the picture', () => {
    const { container } = wrap(<BackpropStepper />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Input x1'), { target: { value: '0.5' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Target t'), { target: { value: '2' } })
    expect(snapshot(container)).not.toBe(m2)
    const m3 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Bias b1'), { target: { value: 'none' } })
    expect(snapshot(container)).not.toBe(m3)
  })
  it('BackpropStepper reaches the lesson numbers at the last step', () => {
    const { container } = wrap(<BackpropStepper />)
    for (let i = 0; i < 8; i++) fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    const txt = container.querySelector('.readout')!.textContent!
    expect(txt).toContain('0.25')
    expect(txt).toContain('g_x')
  })
  it('CostCounter: Step, sliders and the checkpoint toggle change the picture', () => {
    const { container } = wrap(<CostCounter />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Layer width w'), { target: { value: '500' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Inputs n'), { target: { value: '2' } })
    expect(snapshot(container)).not.toBe(m2)
    const m3 = snapshot(container)
    fireEvent.click(screen.getByLabelText('Checkpoint the reverse pass'))
    expect(snapshot(container)).not.toBe(m3)
  })
  it('static figures render', () => {
    const { container } = wrap(
      <>
        <GraphFig />
        <OrderFig />
      </>,
    )
    expect(container.querySelectorAll('svg').length).toBe(2)
  })
})
