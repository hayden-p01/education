import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { DimensionBound } from './DimensionBound'
import { Hyperplanes } from './Hyperplanes'
import { PcaVsRandom } from './PcaVsRandom'
import { ProjectCloud } from './ProjectCloud'

const wrap = (el: React.ReactElement) => render(<MemoryRouter>{el}</MemoryRouter>)
const snap = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')?.textContent

afterEach(cleanup)

describe('A1 widgets render, Step and inputs change them', () => {
  it.each([
    ['ProjectCloud', <ProjectCloud key="a" />],
    ['DimensionBound', <DimensionBound key="b" />],
    ['PcaVsRandom', <PcaVsRandom key="c" />],
    ['Hyperplanes', <Hyperplanes key="d" />],
  ])('%s: Step changes the drawing or readout', (_n, el) => {
    const { container } = wrap(el)
    expect(container.querySelector('svg')).not.toBeNull()
    const before = snap(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snap(container)).not.toEqual(before)
  })
  it.each([
    ['ProjectCloud', <ProjectCloud key="a" />],
    ['DimensionBound', <DimensionBound key="b" />],
    ['PcaVsRandom', <PcaVsRandom key="c" />],
    ['Hyperplanes', <Hyperplanes key="d" />],
  ])('%s: the first slider changes the drawing or readout', (_n, el) => {
    const { container } = wrap(el)
    const before = snap(container)
    const r = container.querySelector('input[type=range]') as HTMLInputElement
    fireEvent.change(r, { target: { value: String(Number(r.max) * 0.9 + Number(r.min) * 0.1) } })
    expect(snap(container)).not.toEqual(before)
  })
  it('PcaVsRandom: the round-cloud toggle changes the readout', () => {
    const { container } = wrap(<PcaVsRandom />)
    const before = snap(container)
    fireEvent.click(screen.getByLabelText(/Round cloud/))
    expect(snap(container)).not.toEqual(before)
  })
  it('ProjectCloud: redraw changes the readout', () => {
    const { container } = wrap(<ProjectCloud />)
    const before = snap(container)
    fireEvent.click(screen.getByRole('button', { name: /Redraw/ }))
    expect(snap(container)).not.toEqual(before)
  })
})
