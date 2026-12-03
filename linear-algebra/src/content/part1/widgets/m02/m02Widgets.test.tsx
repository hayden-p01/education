import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { ComposePlayground } from './ComposePlayground'
import { ShiftFig, MiniMap } from './figures'
import { LiftFlatten } from './LiftFlatten'
import { MatrixViews } from './MatrixViews'

afterEach(cleanup)
const wrap = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('m02 widgets render and respond', () => {
  it('ComposePlayground shows both products and responds to Step, swap and presets', () => {
    const { container } = wrap(<ComposePlayground />)
    const readout = () => container.querySelector('.readout')!.textContent!
    expect(readout()).toContain('B first, then A: the product is AB')
    expect(readout()).toContain('no, order matters')
    const before = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.querySelector('svg')!.innerHTML).not.toBe(before)
    fireEvent.click(screen.getByRole('checkbox'))
    expect(readout()).toContain('A first, then B: the product is BA')
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'rot90' } })
    fireEvent.change(screen.getAllByRole('combobox')[1], { target: { value: 'rot30' } })
    expect(readout()).toContain('yes, these two commute')
  })
  it('LiftFlatten lifts and flattens, and responds to Step, the angle slider and entries', () => {
    const { container } = wrap(<LiftFlatten />)
    const readout = () => container.querySelector('.readout')!.textContent!
    expect(readout()).toContain('shape (3, 2)')
    expect(readout()).toContain('2 independent columns')
    const before = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.querySelector('svg')!.innerHTML).not.toBe(before)
    const slider = container.querySelector('input[type=range]') as HTMLInputElement
    const b2 = container.querySelector('svg')!.innerHTML
    fireEvent.change(slider, { target: { value: '-10' } })
    expect(container.querySelector('svg')!.innerHTML).not.toBe(b2)
    fireEvent.change(screen.getByLabelText('a31'), { target: { value: '0' } })
    expect(readout()).toContain('2 independent columns')
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'flatten' } })
    expect(readout()).toContain('shape (2, 3)')
    expect(readout()).toContain('A n = (0.00, 0.00)')
    fireEvent.change(screen.getAllByRole('combobox')[1], { target: { value: 'rank1' } })
    expect(readout()).toContain('1 independent column:')
  })
  it('MatrixViews shows numbers, the column walk and the code, and responds to entries and the reading', () => {
    const { container } = wrap(<MatrixViews />)
    const readout = () => container.querySelector('.readout')!.textContent!
    expect(container.querySelector('.mv-code')!.textContent).toContain('A @ x           # -> [1, 7]')
    expect(readout()).toContain('(1, 7)')
    fireEvent.change(screen.getByLabelText('a11'), { target: { value: '2' } })
    expect(container.querySelector('.mv-code')!.textContent).toContain('# -> [4, 7]')
    fireEvent.change(screen.getAllByRole('combobox')[1], { target: { value: 'rows' } })
    expect(readout()).toContain('row 1 paired with x')
    expect(container.querySelectorAll('[role=slider]').length).toBeGreaterThanOrEqual(2)
  })
  it('figures render', () => {
    const { container } = wrap(<><ShiftFig /><MiniMap m={[1, 0, 0, 1]} label="identity" /></>)
    expect(container.querySelectorAll('svg').length).toBe(2)
  })
})
