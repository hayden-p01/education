import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { ApertureLk } from './ApertureLk'
import { CostVolumeSlice } from './CostVolumeSlice'
import { BlockMatchFig, BrightnessFig, FallFlowFig, MotionFieldFig, PyramidFig, RaftOverviewFig, TensorFig } from './figures'
import { RaftIterations } from './RaftIterations'

afterEach(cleanup)
const mount = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const ro = (c: HTMLElement) => c.querySelector('.readout')!.textContent!
const stepBtn = (c: HTMLElement) => Array.from(c.querySelectorAll('button')).find((b) => b.textContent?.startsWith('Step'))!
const sliders = (c: HTMLElement) => Array.from(c.querySelectorAll('input[type=range]'))

describe('07A widgets', () => {
  it('aperture widget: Step sweeps the window, the select jumps to an edge', () => {
    const { container } = mount(<ApertureLk />)
    expect(ro(container)).toContain('corner')
    const before = ro(container)
    fireEvent.click(stepBtn(container))
    expect(ro(container)).not.toEqual(before)
    fireEvent.change(container.querySelector('select')!, { target: { value: 'edge' } })
    expect(ro(container)).toContain('edge')
    fireEvent.change(container.querySelector('select')!, { target: { value: 'flat' } })
    expect(ro(container)).toContain('flat')
    const svg0 = container.querySelector('svg')!.innerHTML
    fireEvent.change(sliders(container)[4], { target: { value: '4' } }) // speed
    expect(container.querySelector('svg')!.innerHTML).not.toEqual(svg0)
  })
  it('cost volume widget: mode select and shift slider change the readout, Step moves the sweep', () => {
    const { container } = mount(<CostVolumeSlice />)
    expect(ro(container)).toContain('matched')
    fireEvent.change(container.querySelector('select')!, { target: { value: 'single' } })
    expect(ro(container)).toContain('lost')
    fireEvent.change(container.querySelector('select')!, { target: { value: 'pyramid' } })
    const before = ro(container)
    fireEvent.click(stepBtn(container))
    expect(ro(container)).not.toEqual(before)
    const b2 = ro(container)
    fireEvent.change(sliders(container)[3], { target: { value: '20' } }) // query x
    expect(ro(container)).not.toEqual(b2)
  })
  it('RAFT toy: Step advances the iteration and the lookup radius changes the readout', () => {
    const { container } = mount(<RaftIterations />)
    expect(ro(container)).toContain('iteration 0')
    fireEvent.click(stepBtn(container))
    expect(ro(container)).toContain('iteration 1')
    const before = ro(container)
    fireEvent.change(sliders(container)[1], { target: { value: '4' } })
    expect(ro(container)).not.toEqual(before)
    const svg0 = container.querySelector('svg')!.innerHTML
    fireEvent.change(sliders(container)[2], { target: { value: '7' } })
    expect(container.querySelector('svg')!.innerHTML).not.toEqual(svg0)
  })
  it('static figures render', () => {
    const { container } = mount(
      <>
        <BrightnessFig />
        <TensorFig />
        <MotionFieldFig />
        <PyramidFig />
        <BlockMatchFig />
        <FallFlowFig />
        <RaftOverviewFig />
      </>,
    )
    expect(container.querySelectorAll('svg').length).toBe(7)
  })
})
