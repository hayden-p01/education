import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { EliminationStepper } from './EliminationStepper'
import { RowColumnPicture } from './RowColumnPicture'

afterEach(cleanup)
const wrap = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('m04 widgets render and respond', () => {
  it('RowColumnPicture shows the unique solution, responds to Step, the case select and a slider', () => {
    const { container } = wrap(<RowColumnPicture />)
    const readout = () => container.querySelector('.readout')!.textContent
    expect(readout()).toContain('unique solution x = (2.00, 1.00)')
    const before = container.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.innerHTML).not.toBe(before)
    expect(readout()).toContain('det A = 4.75')
    fireEvent.change(screen.getByLabelText('Case'), { target: { value: 'none' } })
    expect(readout()).toContain('no solution')
    fireEvent.change(screen.getByLabelText('Case'), { target: { value: 'infinite' } })
    expect(readout()).toContain('infinitely many')
    fireEvent.change(screen.getByLabelText('b2'), { target: { value: '4' } })
    expect(readout()).toContain('no solution')
    fireEvent.change(screen.getByLabelText('squash s'), { target: { value: '0.5' } })
    expect(readout()).toContain('unique solution')
  })
  it('EliminationStepper steps through the 2x2 system and the others', () => {
    const { container } = wrap(<EliminationStepper />)
    const readout = () => container.querySelector('.readout')!.textContent
    expect(readout()).toContain('step 0 of 4')
    const before = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(readout()).toContain('R2 ← R2 − 0.5·R1')
    expect(container.querySelector('svg')!.innerHTML).not.toBe(before)
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(readout()).toContain('x = (1, 3)')
    fireEvent.change(screen.getByLabelText('System'), { target: { value: 'free' } })
    expect(readout()).toContain('step 0 of')
    for (let i = 0; i < 7; i++) fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(readout()).toContain('x = (1, 2, 0)')
    fireEvent.change(screen.getByLabelText('free variable t'), { target: { value: '2' } })
    expect(readout()).toContain('x = (-1, 0, 2)')
    fireEvent.click(screen.getByLabelText('Show L and U'))
    expect(container.textContent).toContain('multipliers so far')
    fireEvent.change(screen.getByLabelText('System'), { target: { value: 'none' } })
    for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(readout()).toContain('no solution')
  })
})
