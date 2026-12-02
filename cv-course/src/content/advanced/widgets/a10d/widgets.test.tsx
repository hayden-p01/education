import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { CameraRelative } from './CameraRelative'
import { MeanVersusSamples } from './MeanVersusSamples'
import { ViewsVersusPrior } from './ViewsVersusPrior'

afterEach(cleanup)
const mount = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const ro = (c: HTMLElement) => c.querySelector('.readout')!.textContent
const step = (c: HTMLElement) => fireEvent.click(Array.from(c.querySelectorAll('button')).find((b) => /Step/.test(b.textContent ?? ''))!)

describe('10D widgets', () => {
  it('views versus prior: Step adds a view, the length-scale slider changes the readout', () => {
    const { container } = mount(<ViewsVersusPrior />)
    expect(container.querySelector('svg')).not.toBeNull()
    const a = ro(container)
    step(container)
    expect(ro(container)).not.toBe(a)
    const b = ro(container)
    fireEvent.change(container.querySelectorAll('input[type=range]')[1], { target: { value: '0.4' } })
    expect(ro(container)).not.toBe(b)
  })
  it('camera relative: Step and sliders change the readout', () => {
    const { container } = mount(<CameraRelative />)
    const a = ro(container)
    step(container)
    expect(ro(container)).not.toBe(a)
    fireEvent.change(container.querySelectorAll('input[type=range]')[0], { target: { value: '0' } })
    expect(ro(container)).toContain('0 deg')
  })
  it('mean versus samples: Step and slider change the readout', () => {
    const { container } = mount(<MeanVersusSamples />)
    const a = ro(container)
    step(container)
    expect(ro(container)).not.toBe(a)
    fireEvent.change(container.querySelector('input[type=range]')!, { target: { value: '9' } })
    expect(ro(container)).toContain('N = 9')
  })
})
