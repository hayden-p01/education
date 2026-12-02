import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { FivePageRank } from './FivePageRank'
import { ShearFig } from './figures'
import { RepeatedMap } from './RepeatedMap'

afterEach(cleanup)
const wrap = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('m10b widgets render and respond', () => {
  it('RepeatedMap steps, switches preset, toggles normalize and edits entries', () => {
    const { container } = wrap(<RepeatedMap />)
    const readout = () => container.querySelector('.readout')!.textContent!
    expect(readout()).toContain('λ₁ = 1.000')
    const before = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.querySelector('svg')!.innerHTML).not.toBe(before)
    expect(readout()).toContain('step k = 6')
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'in' } })
    expect(readout()).toContain('|λ| = 0.900')
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'shear' } })
    expect(readout()).toContain('only one eigen line')
    const svg1 = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByRole('checkbox'))
    expect(container.querySelector('svg')!.innerHTML).not.toBe(svg1)
    fireEvent.change(screen.getByLabelText('a12'), { target: { value: '0.5' } })
    expect(screen.getByRole('combobox')).toHaveProperty('value', 'custom')
  })
  it('RepeatedMap polar mode reads modulus and angle off the sliders', () => {
    const { container } = wrap(<RepeatedMap mode="polar" id="m10b-test" />)
    const readout = () => container.querySelector('.readout')!.textContent!
    expect(readout()).toContain('|λ| = 0.900')
    fireEvent.change(screen.getByLabelText('Modulus r'), { target: { value: '1.1' } })
    expect(readout()).toContain('spirals out')
    fireEvent.change(screen.getByLabelText('Angle θ'), { target: { value: '60' } })
    expect(readout()).toContain('turn 60.0°')
  })
  it('FivePageRank converges, responds to damping and link toggles', () => {
    const { container } = wrap(<FivePageRank />)
    const readout = () => container.querySelector('.readout')!.textContent!
    expect(readout()).toContain('step k = 0')
    const before = readout()
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(readout()).not.toBe(before)
    expect(readout()).toContain('sum of r = 1.0000')
    fireEvent.change(screen.getByLabelText('Damping d'), { target: { value: '0.5' } })
    expect(readout()).toContain('never above d = 0.50')
    const svg = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByLabelText('A links to E'))
    expect(container.querySelector('svg')!.innerHTML).not.toBe(svg)
    fireEvent.click(screen.getByLabelText('B links to C'))
    expect(readout()).toContain('no out-links')
  })
  it('the shear figure renders', () => {
    const { container } = wrap(<ShearFig />)
    expect(container.querySelectorAll('svg').length).toBe(1)
  })
})
