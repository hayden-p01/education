import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { MeanVsSamples } from './MeanVsSamples'
import { TwoMoonsLab } from './TwoMoonsLab'

afterEach(cleanup)
const mount = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('a10a widgets', () => {
  it('mean versus samples responds to the separation slider and Step', () => {
    const { container, getByText } = mount(<MeanVsSamples />)
    const ro = () => container.querySelector('.readout')!.textContent
    const before = ro()
    const [sep] = Array.from(container.querySelectorAll('input[type=range]'))
    fireEvent.change(sep, { target: { value: '0.5' } })
    expect(ro()).not.toBe(before)
    const b2 = ro()
    fireEvent.click(getByText(/Step/))
    expect(ro()).not.toBe(b2)
  })
  it('two-moons lab renders every mode and each slider changes the readout', () => {
    const { container, getByText } = mount(<TwoMoonsLab />)
    const ro = () => container.querySelector('.readout')!.textContent
    const mode = container.querySelector('select') as HTMLSelectElement
    for (const m of ['noising', 'score', 'sampler', 'flow', 'guidance']) {
      fireEvent.change(mode, { target: { value: m } })
      expect(container.querySelector('svg')).not.toBeNull()
      const a = ro()
      const first = container.querySelector('input[type=range]') as HTMLInputElement
      fireEvent.change(first, { target: { value: '0.85' } })
      expect(ro(), m).not.toBe(a)
      const b = ro()
      fireEvent.click(getByText(/Step/))
      expect(ro(), `${m} step`).not.toBe(b)
    }
  })
})
