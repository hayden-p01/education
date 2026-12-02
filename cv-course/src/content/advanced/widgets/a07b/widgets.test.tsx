import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { BaselineWidget } from './BaselineWidget'
import { DriftWidget } from './DriftWidget'
import { FlowFromMotion } from './FlowFromMotion'
import { OrientationFig, PipelineFig, RatioFig } from './Figs'

afterEach(cleanup)
const mount = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const ro = (c: HTMLElement) => c.querySelector('.readout')!.textContent
const step = (c: HTMLElement) => fireEvent.click(Array.from(c.querySelectorAll('button')).find((b) => b.textContent?.includes('Step'))!)

describe('07B widgets', () => {
  it('drift widget: step, noise slider and occlusion slider change the output', () => {
    const { container } = mount(<DriftWidget />)
    const before = container.querySelector('svg')!.innerHTML
    step(container)
    expect(container.querySelector('svg')!.innerHTML).not.toBe(before)
    step(container)
    step(container)
    const sliders = Array.from(container.querySelectorAll('input[type=range]'))
    const r0 = ro(container)
    fireEvent.change(sliders[0], { target: { value: '0.9' } })
    expect(ro(container)).not.toBe(r0)
    fireEvent.change(sliders[2], { target: { value: '0' } })
    expect(container.querySelector('.w-occ')).toBeNull()
  })
  it('flow widget: step, a slider and the select change the output', () => {
    const { container } = mount(<FlowFromMotion />)
    const before = container.querySelector('svg')!.innerHTML
    step(container)
    expect(container.querySelector('svg')!.innerHTML).not.toBe(before)
    const sliders = Array.from(container.querySelectorAll('input[type=range]'))
    const r0 = ro(container)
    fireEvent.change(sliders[1], { target: { value: '15' } })
    expect(ro(container)).not.toBe(r0)
    fireEvent.change(container.querySelector('select')!, { target: { value: 'depth' } })
    expect(ro(container)).toContain('median relative depth error')
  })
  it('baseline widget: step and sliders change the readout', () => {
    const { container } = mount(<BaselineWidget />)
    const r0 = ro(container)
    step(container)
    expect(ro(container)).not.toBe(r0)
    const sliders = Array.from(container.querySelectorAll('input[type=range]'))
    const r1 = ro(container)
    fireEvent.change(sliders[1], { target: { value: '6' } })
    expect(ro(container)).not.toBe(r1)
  })
  it('static figures render', () => {
    const { container } = mount(
      <>
        <PipelineFig />
        <OrientationFig />
        <RatioFig />
      </>,
    )
    expect(container.querySelectorAll('svg').length).toBe(3)
  })
})
