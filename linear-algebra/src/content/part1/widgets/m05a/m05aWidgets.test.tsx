import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { notebook } from '../../../../components/py/notebook'
import { CollapseExplorer } from './CollapseExplorer'
import { DimensionCounter } from './DimensionCounter'
import { Reachability } from './Reachability'

afterEach(cleanup)
const wrap = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>)
const readout = (c: HTMLElement) => c.querySelector('.readout')!.textContent ?? ''

const nb = notebook({ id: 'm05a-test', title: 't', lesson: '/course/05a-column-and-null-space', steps: [{ id: 's', title: 's', code: 'b = 1' }] })

describe('m05a widgets', () => {
  it('Reachability still works with a follow prop before any cell has run', () => {
    const { container } = wrap(<Reachability follow={{ nb, name: 'b' }} />)
    expect(readout(container)).toContain('b = (2.00, 3.00, 4.00)')
    expect(readout(container)).toContain('not in C(A)')
  })
  it('Reachability: unreachable at start, Step pulls b onto the sheet, presets change the rank', () => {
    const { container } = wrap(<Reachability />)
    expect(readout(container)).toContain('not in C(A)')
    const before = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.querySelector('svg')!.innerHTML).not.toBe(before)
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'line' } })
    expect(readout(container)).toContain('rank 1')
  })
  it('Collapse: sliding changes the input but not the output; Step moves; 3x3 mode', () => {
    const { container } = wrap(<CollapseExplorer />)
    expect(readout(container)).toContain('A n  = (0.00, 0.00)')
    const before = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.querySelector('svg')!.innerHTML).not.toBe(before)
    expect(readout(container)).toContain('x moved, A x did not')
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: '3' } })
    expect(readout(container)).toContain('A n  = (0.00, 0.00, 0.00)')
  })
  it('Dimension counter: Step lowers r and a slider changes n', () => {
    const { container } = wrap(<DimensionCounter />)
    expect(readout(container)).toContain('2 + 2 = 4')
    const before = readout(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(readout(container)).not.toBe(before)
    fireEvent.change(screen.getByLabelText('n (columns)'), { target: { value: '8' } })
    expect(readout(container)).toContain('= 8')
  })
})
