import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { ChainOfMaps } from './ChainOfMaps'
import { AdBcFig, CollapseFig } from './figures'
import { SignedArea } from './SignedArea'

afterEach(cleanup)
const wrap = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('m03 widgets render and respond', () => {
  it('SignedArea shows det 5 and responds to Step, presets and mode', () => {
    const { container } = wrap(<SignedArea />)
    const readout = () => container.querySelector('.readout')!.textContent
    expect(readout()).toContain('det A = 5')
    const before = container.querySelector('svg')!.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.querySelector('svg')!.innerHTML).not.toBe(before)
    expect(readout()).toContain('morph')
    fireEvent.change(screen.getAllByRole('combobox')[1], { target: { value: 'mirror' } })
    expect(readout()).toContain('det A = -1')
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: '3' } })
    expect(readout()).toContain('volume')
    fireEvent.change(screen.getAllByRole('combobox')[1], { target: { value: 'flat' } })
    expect(readout()).toContain('flat box')
  })
  it('ChainOfMaps shows the product and responds to Step and swap', () => {
    const { container } = wrap(<ChainOfMaps />)
    const readout = () => container.querySelector('.readout')!.textContent
    expect(readout()).toContain('det A x det B = 2')
    const before = readout()
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(readout()).not.toBe(before)
    fireEvent.click(screen.getByRole('checkbox'))
    expect(readout()).toContain('det(AB) = 2')
  })
  it('figures render', () => {
    const { container } = wrap(<><AdBcFig /><CollapseFig /></>)
    expect(container.querySelectorAll('svg').length).toBe(2)
  })
})
