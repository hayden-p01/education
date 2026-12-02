import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { HistoryGuidance1D } from './HistoryGuidance1D'
import { NoiseLevelMatrix } from './NoiseLevelMatrix'
import { RolloutDrift } from './RolloutDrift'

afterEach(cleanup)
const mount = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const ro = (c: HTMLElement) => c.querySelector('.readout')!.textContent
const step = (c: HTMLElement) => fireEvent.click(Array.from(c.querySelectorAll('button')).find((b) => /Step/.test(b.textContent ?? ''))!)

describe('10C widgets', () => {
  it('rollout drift: Step and sliders change the readout', () => {
    const { container } = mount(<RolloutDrift />)
    expect(container.querySelector('svg')).not.toBeNull()
    const a = ro(container)
    step(container)
    expect(ro(container)).not.toBe(a)
    const g = container.querySelectorAll('input[type=range]')[1]
    fireEvent.change(g, { target: { value: '0.9' } })
    expect(ro(container)).toContain('saturates')
  })
  it('noise-level matrix: Step moves the call, select changes the call count', () => {
    const { container } = mount(<NoiseLevelMatrix />)
    const a = ro(container)
    step(container)
    expect(ro(container)).not.toBe(a)
    fireEvent.change(container.querySelector('select')!, { target: { value: 'full' } })
    expect(ro(container)).toContain('network calls = 3')
  })
  it('history guidance: Step and sliders change the readout', () => {
    const { container } = mount(<HistoryGuidance1D />)
    const a = ro(container)
    step(container)
    expect(ro(container)).not.toBe(a)
    fireEvent.change(container.querySelectorAll('input[type=range]')[1], { target: { value: '1' } })
    expect(ro(container)).toContain('history noise = 1.00')
  })
})
