import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { CollapseSandbox } from './CollapseSandbox'
import { GalleryFig, WhereLossLivesFig } from './figures'
import { InfoNceExplorer } from './InfoNceExplorer'

afterEach(cleanup)
const mount = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const ro = (c: HTMLElement) => c.querySelector('.readout')!.textContent!
const step = (c: HTMLElement) => fireEvent.click(Array.from(c.querySelectorAll('button')).find((b) => b.textContent?.startsWith('Step'))!)

describe('04B widgets', () => {
  it('InfoNCE explorer: sliders and Step change the readout and the svg', () => {
    const { container } = mount(<InfoNceExplorer />)
    const before = ro(container)
    const svg0 = container.querySelector('svg')!.innerHTML
    const [nSlider] = Array.from(container.querySelectorAll('input[type=range]'))
    fireEvent.change(nSlider, { target: { value: '64' } })
    expect(ro(container)).not.toEqual(before)
    expect(ro(container)).toContain('log N = 4.159')
    expect(container.querySelector('svg')!.innerHTML).not.toEqual(svg0)
    const mid = ro(container)
    step(container)
    expect(ro(container)).not.toEqual(mid)
  })
  it('collapse sandbox: toggles change the verdict, Step moves the frame', () => {
    const { container } = mount(<CollapseSandbox />)
    expect(ro(container)).toContain('verdict: healthy')
    const [center] = Array.from(container.querySelectorAll('input[type=checkbox]'))
    fireEvent.click(center)
    expect(ro(container)).toContain('constant collapse')
    fireEvent.click(center)
    const before = ro(container)
    step(container)
    expect(ro(container)).not.toEqual(before)
    const sliders = Array.from(container.querySelectorAll('input[type=range]'))
    const svg0 = container.querySelector('svg')!.innerHTML
    fireEvent.change(sliders[0], { target: { value: '0.9' } })
    expect(container.querySelector('svg')!.innerHTML).not.toEqual(svg0)
  })
  it('static figures render', () => {
    const { container } = mount(
      <>
        <GalleryFig />
        <WhereLossLivesFig />
      </>,
    )
    expect(container.querySelectorAll('svg').length).toBe(2)
  })
})
