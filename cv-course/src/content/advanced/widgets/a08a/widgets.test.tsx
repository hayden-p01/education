import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { EncodingWidget } from './EncodingWidget'
import { CameraFramesFig, ScrFig, SphereTraceFig } from './Figs'
import { RayWidget } from './RayWidget'
import { SplatWidget } from './SplatWidget'

afterEach(cleanup)
const mount = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const ro = (c: HTMLElement) => c.querySelector('.readout')!.textContent
const svgHtml = (c: HTMLElement) => c.querySelector('svg')!.innerHTML
const step = (c: HTMLElement) => fireEvent.click(Array.from(c.querySelectorAll('button')).find((b) => b.textContent?.includes('Step'))!)
const sliders = (c: HTMLElement) => Array.from(c.querySelectorAll('input[type=range]'))

describe('08A widgets', () => {
  it('encoding widget: step, slider and mode change the output', () => {
    const { container } = mount(<EncodingWidget />)
    const r0 = ro(container)
    step(container)
    expect(ro(container)).not.toBe(r0)
    const r1 = ro(container)
    fireEvent.change(sliders(container)[0], { target: { value: '8' } })
    expect(ro(container)).not.toBe(r1)
    fireEvent.change(container.querySelector('select')!, { target: { value: 'hash' } })
    expect(ro(container)).toContain('vertices sharing a slot')
    const h0 = ro(container)
    step(container)
    expect(ro(container)).not.toBe(h0)
    fireEvent.change(sliders(container)[0], { target: { value: '128' } })
    expect(ro(container)).toContain('vertices sharing a slot: 0')
  })
  it('ray widget: step and sliders change the output', () => {
    const { container } = mount(<RayWidget />)
    const r0 = ro(container)
    step(container)
    expect(ro(container)).not.toBe(r0)
    const s0 = svgHtml(container)
    fireEvent.change(sliders(container)[1], { target: { value: '0.5' } })
    expect(svgHtml(container)).not.toBe(s0)
    fireEvent.change(sliders(container)[0], { target: { value: '64' } })
    expect(ro(container)).toContain('N = 64')
  })
  it('splat widget: both modes react to step, sliders and the order select', () => {
    const { container } = mount(<SplatWidget />)
    const r0 = ro(container)
    step(container)
    expect(ro(container)).not.toBe(r0)
    const r1 = ro(container)
    fireEvent.change(sliders(container)[3], { target: { value: '0.3' } })
    expect(ro(container)).not.toBe(r1)
    fireEvent.change(container.querySelectorAll('select')[0], { target: { value: 'composite' } })
    expect(ro(container)).toContain('pixel brightness')
    const c0 = ro(container)
    fireEvent.change(container.querySelectorAll('select')[1], { target: { value: 'CBA' } })
    expect(ro(container)).not.toBe(c0)
    const c1 = ro(container)
    step(container)
    expect(ro(container)).not.toBe(c1)
  })
  it('static figures render', () => {
    const { container } = mount(
      <>
        <CameraFramesFig />
        <SphereTraceFig />
        <ScrFig />
      </>,
    )
    expect(container.querySelectorAll('svg').length).toBe(3)
  })
})
