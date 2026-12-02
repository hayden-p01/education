import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { RayleighDeflate } from './RayleighDeflate'
import { SvdFromAtA } from './SvdFromAtA'
import { TryToBeat } from './TryToBeat'

const wrap = (el: React.ReactElement) => render(<MemoryRouter>{el}</MemoryRouter>)
const snap = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')?.textContent

afterEach(cleanup)

describe('A2 widgets render, and Step changes them', () => {
  it.each([
    ['RayleighDeflate', <RayleighDeflate key="a" />],
    ['SvdFromAtA', <SvdFromAtA key="b" />],
    ['TryToBeat', <TryToBeat key="c" />],
  ])('%s', (_n, el) => {
    const { container } = wrap(el)
    expect(container.querySelector('svg')).not.toBeNull()
    const before = snap(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snap(container)).not.toEqual(before)
  })
  it('Rayleigh: sliders, the mode select and the deflate toggle change the drawing', () => {
    const { container } = wrap(<RayleighDeflate />)
    let before = snap(container)
    fireEvent.change(container.querySelector('input[type=range]')!, { target: { value: '100' } })
    expect(snap(container)).not.toEqual(before)
    before = snap(container)
    fireEvent.click(screen.getByLabelText(/Deflate/))
    expect(snap(container)).not.toEqual(before)
    before = snap(container)
    fireEvent.change(screen.getByLabelText('Mode'), { target: { value: 'three' } })
    expect(snap(container)).not.toEqual(before)
    before = snap(container)
    fireEvent.click(screen.getByLabelText(/Deflate/))
    expect(snap(container)).not.toEqual(before)
  })
  it('SVD: typing an entry changes the readout and the stage buttons change the drawing', () => {
    const { container } = wrap(<SvdFromAtA />)
    let before = snap(container)
    fireEvent.change(screen.getByLabelText('a11'), { target: { value: '4' } })
    expect(snap(container)).not.toEqual(before)
    before = snap(container)
    fireEvent.click(screen.getByRole('button', { name: /Divide by length/ }))
    expect(snap(container)).not.toEqual(before)
  })
  it('TryToBeat: rank and competitor change the drawing, and the gap stays nonnegative', () => {
    const { container } = wrap(<TryToBeat />)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    let before = snap(container)
    fireEvent.change(container.querySelector('input[type=range]')!, { target: { value: '3' } })
    expect(snap(container)).not.toEqual(before)
    before = snap(container)
    fireEvent.change(screen.getByLabelText('Competitor'), { target: { value: 'gd' } })
    expect(snap(container)).not.toEqual(before)
    expect(container.querySelector('.readout')!.textContent).not.toMatch(/gap = -/)
  })
})
