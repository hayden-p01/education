import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { CharPolyShift } from './CharPolyShift'
import { EigenFinder } from './EigenFinder'
import { EigenbasisStages } from './EigenbasisStages'

afterEach(cleanup)
const wrap = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>)
const readout = (c: HTMLElement) => c.querySelector('.readout')!.textContent!

describe('m10a widgets render and respond', () => {
  it('EigenFinder: Step turns v, preset and toggle change the readout', () => {
    const { container } = wrap(<EigenFinder />)
    expect(readout(container)).toContain('hidden')
    const before = readout(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(readout(container)).not.toBe(before)
    fireEvent.click(screen.getByRole('checkbox'))
    expect(readout(container)).toContain('lambda 5')
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'rot' } })
    expect(readout(container)).toContain('complex')
  })
  it('EigenFinder reports an eigen direction at 45 degrees for the example', () => {
    const { container } = wrap(<EigenFinder />)
    fireEvent.change(screen.getByRole('slider'), { target: { value: '45' } })
    expect(readout(container)).toContain('A v = 5.00 v')
  })
  it('CharPolyShift: det(A - 5I) is 0, rotation has no real root', () => {
    const { container } = wrap(<CharPolyShift />)
    const before = readout(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(readout(container)).not.toBe(before)
    fireEvent.change(screen.getByRole('slider'), { target: { value: '5' } })
    expect(readout(container)).toContain('det(A - λI) = 0')
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'rot' } })
    expect(readout(container)).toContain('no real root')
  })
  it('EigenbasisStages: Step advances the stage, A p is reached at the end', () => {
    const { container } = wrap(<EigenbasisStages />)
    const before = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.querySelector('svg')!.innerHTML).not.toBe(before)
    fireEvent.change(screen.getAllByRole('slider')[0], { target: { value: '3' } })
    expect(readout(container)).toContain('done')
    expect(readout(container)).toContain('A p = (4.50, 3.50)')
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'shear' } })
    expect(readout(container)).toContain('no eigenbasis')
  })
})
