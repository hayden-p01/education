import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { AliasingExplorer } from './AliasingExplorer'
import { FrequencyPlayground } from './FrequencyPlayground'
import { PyramidExplorer } from './PyramidExplorer'
import { ResizeLab } from './ResizeLab'
import { GratingsAndFigs } from './figsSmoke'

afterEach(cleanup)
const mount = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const ro = (c: HTMLElement) => c.querySelector('.readout')!.textContent ?? ''
const sliders = (c: HTMLElement) => Array.from(c.querySelectorAll('input[type=range]'))
const selects = (c: HTMLElement) => Array.from(c.querySelectorAll('select'))
const svgOf = (c: HTMLElement) => c.querySelector('svg')!.innerHTML

describe('02A widgets', () => {
  it('aliasing explorer reacts to sliders', () => {
    const { container } = mount(<AliasingExplorer />)
    expect(ro(container)).toContain('alias frequency = 0.10')
    fireEvent.change(sliders(container)[0], { target: { value: '0.3' } })
    expect(ro(container)).toContain('alias frequency = 0.30')
    expect(ro(container)).toContain('not aliased')
  })
  it('frequency playground: every mode responds to its controls and Step', () => {
    const { container } = mount(<FrequencyPlayground />)
    expect(ro(container)).toContain('(kx, ky) = (3, 2)')
    const before = svgOf(container)
    fireEvent.change(sliders(container)[0], { target: { value: '5' } })
    expect(ro(container)).toContain('(kx, ky) = (5, 2)')
    expect(svgOf(container)).not.toBe(before)
    fireEvent.click(Array.from(container.querySelectorAll('button')).find((b) => /step/i.test(b.textContent ?? ''))!)
    expect(ro(container)).not.toContain('(kx, ky) = (5, 2)')
    fireEvent.change(selects(container)[0], { target: { value: 'build' } })
    const s1 = svgOf(container)
    fireEvent.change(sliders(container)[0], { target: { value: '40' } })
    expect(svgOf(container)).not.toBe(s1)
    expect(ro(container)).toContain('81 of 1024')
    fireEvent.change(selects(container)[0], { target: { value: 'filter' } })
    const s2 = svgOf(container)
    fireEvent.change(sliders(container)[0], { target: { value: '12' } })
    expect(svgOf(container)).not.toBe(s2)
    fireEvent.change(selects(container)[1], { target: { value: 'high' } })
    expect(ro(container)).toContain('high mask')
    fireEvent.change(selects(container)[0], { target: { value: 'phase' } })
    fireEvent.change(sliders(container)[0], { target: { value: '1' } })
    expect(ro(container)).toContain('the plate appears')
  })
  it('pyramid explorer: gain 1 is lossless, another gain is not', () => {
    const { container } = mount(<PyramidExplorer />)
    expect(ro(container)).toContain('lossless')
    fireEvent.change(sliders(container)[0], { target: { value: '2' } })
    expect(ro(container)).not.toContain('lossless')
    fireEvent.change(selects(container)[0], { target: { value: '2' } })
    expect(ro(container)).toContain('on L2')
  })
  it('resize lab: nearest keeps false stripes, blur removes them', () => {
    const { container } = mount(<ResizeLab />)
    expect(ro(container)).toContain('false')
    fireEvent.change(selects(container)[1], { target: { value: 'blur' } })
    expect(ro(container)).toContain('removed')
    fireEvent.change(sliders(container)[0], { target: { value: '12' } })
    expect(ro(container)).toContain('below')
  })
  it('static figures render', () => {
    const { container } = mount(<GratingsAndFigs />)
    expect(container.querySelectorAll('svg').length).toBe(7)
  })
})
