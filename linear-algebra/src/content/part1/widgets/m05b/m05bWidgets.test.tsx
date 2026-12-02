import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { CombineEquations } from './CombineEquations'
import { BigPictureFig } from './figures'
import { SplitB } from './SplitB'
import { SubspaceExplorer } from './SubspaceExplorer'

afterEach(cleanup)
const wrap = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>)
const readout = (c: HTMLElement) => c.querySelector('.readout')!.textContent ?? ''

describe('m05b widgets render and respond', () => {
  it('SubspaceExplorer: Step, side, preset and solutions toggle change the picture', () => {
    const { container } = wrap(<SubspaceExplorer />)
    expect(readout(container)).toContain('rank 1')
    expect(readout(container)).toContain('row space: a line')
    const before = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.querySelector('svg')!.innerHTML).not.toBe(before)
    const sel = screen.getAllByRole('combobox')
    fireEvent.change(sel[0], { target: { value: 'output' } })
    expect(readout(container)).toContain('left null space')
    fireEvent.change(sel[0], { target: { value: 'input' } })
    fireEvent.change(sel[1], { target: { value: 'full' } })
    expect(readout(container)).toContain('rank 2')
    expect(readout(container)).toContain('null space: only the origin')
    fireEvent.change(sel[1], { target: { value: 'lesson3' } })
    const s1 = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByRole('checkbox'))
    expect(container.querySelector('svg')!.innerHTML).not.toBe(s1)
    fireEvent.change(screen.getByLabelText('a22'), { target: { value: '3' } })
    expect(readout(container)).toContain('rank 2')
  })
  it('CombineEquations reads 0 = 0 or 0 = d at the left null weights', () => {
    const { container } = wrap(<CombineEquations />)
    const before = readout(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(readout(container)).not.toBe(before)
    const sl = screen.getAllByRole('slider')
    fireEvent.change(sl[2], { target: { value: '-1' } })
    expect(readout(container)).toContain('0 = 0')
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'bad' } })
    expect(readout(container)).toContain('no solution')
  })
  it('SplitB shows e = 0 when b3 = b1 + b2', () => {
    const { container } = wrap(<SplitB />)
    expect(readout(container)).toContain('no exact solution')
    const before = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.querySelector('svg')!.innerHTML).not.toBe(before)
    fireEvent.change(screen.getAllByRole('slider')[2], { target: { value: '2' } })
    expect(readout(container)).toContain('has a solution')
  })
  it('big picture figure renders', () => {
    const { container } = wrap(<BigPictureFig />)
    expect(container.querySelectorAll('svg').length).toBe(1)
  })
})
