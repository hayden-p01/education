import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { RouteFig } from './figures'
import { LayerShapes } from './LayerShapes'
import { ThreeReadings } from './ThreeReadings'

afterEach(cleanup)
const wrap = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('m00 widgets', () => {
  it('ThreeReadings responds to Step, mode and sliders', () => {
    const { container } = wrap(<ThreeReadings />)
    const readout = () => container.querySelector('.readout')!.textContent
    expect(readout()).toContain('A x')
    const before = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.querySelector('svg')!.innerHTML).not.toBe(before)
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'cloud' } })
    expect(readout()).toContain('covariance')
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'grid' } })
    expect(readout()).toContain('|det A|')
    const r1 = readout()
    fireEvent.change(screen.getAllByRole('slider')[0], { target: { value: '2' } })
    expect(readout()).not.toBe(r1)
  })
  it('LayerShapes shows (out, in), responds to Step and the bug toggle', () => {
    const { container } = wrap(<LayerShapes />)
    const readout = () => container.querySelector('.readout')!.textContent
    expect(readout()).toContain('layer.weight.shape = (2, 3)')
    const before = readout()
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(readout()).not.toBe(before)
    fireEvent.click(screen.getByRole('checkbox'))
    expect(readout()).toContain('cannot be multiplied')
  })
  it('RouteFig renders links', () => {
    const { container } = wrap(<RouteFig />)
    expect(container.querySelectorAll('a').length).toBe(26)
  })
})
