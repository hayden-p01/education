import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { MemorizeOrGeneralize } from './MemorizeOrGeneralize'
import { SpectrumMeetsNoise } from './SpectrumMeetsNoise'
import { TokenBudget } from './TokenBudget'

afterEach(cleanup)
const mount = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('a10b widgets', () => {
  for (const [name, C, first] of [
    ['spectrum', SpectrumMeetsNoise, '0.9'],
    ['tokens', TokenBudget, '9'],
    ['memorize', MemorizeOrGeneralize, '0.55'],
  ] as const) {
    it(`${name}: slider and Step change the readout`, () => {
      const { container, getByText } = mount(<C />)
      const ro = () => container.querySelector('.readout')!.textContent
      expect(container.querySelector('svg')).not.toBeNull()
      const a = ro()
      fireEvent.change(container.querySelector('input[type=range]')!, { target: { value: first } })
      expect(ro()).not.toBe(a)
      const b = ro()
      fireEvent.click(getByText(/Step/))
      expect(ro()).not.toBe(b)
    })
  }
  it('spectrum: a select changes the readout', () => {
    const { container } = mount(<SpectrumMeetsNoise />)
    const a = container.querySelector('.readout')!.textContent
    fireEvent.change(container.querySelector('select')!, { target: { value: '256' } })
    expect(container.querySelector('.readout')!.textContent).not.toBe(a)
  })
})
