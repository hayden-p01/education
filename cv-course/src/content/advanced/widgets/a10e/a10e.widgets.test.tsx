import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { CompoundingError } from './CompoundingError'
import { DelayedServo } from './DelayedServo'
import { ChunkingFig, ClosedLoopFig, VideoPolicyFig } from './Figs'
import { PolicyHeadLab } from './PolicyHeadLab'
import { TrialsVsConfidence } from './TrialsVsConfidence'

afterEach(cleanup)
const mount = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const ro = (c: HTMLElement) => c.querySelector('.readout')!.textContent
const slider = (c: HTMLElement, i: number) => Array.from(c.querySelectorAll('input[type=range]'))[i]

describe('a10e widgets', () => {
  it('delayed servo reacts to gain and delay', () => {
    const { container } = mount(<DelayedServo />)
    expect(ro(container)).toContain('stable: settles')
    fireEvent.change(slider(container, 0), { target: { value: '1' } })
    expect(ro(container)).toContain('unstable')
    fireEvent.change(slider(container, 1), { target: { value: '0' } })
    expect(ro(container)).toContain('largest stable gain = 2.000')
  })
  it('compounding error reacts to horizon, error and rounds', () => {
    const { container } = mount(<CompoundingError />)
    const before = ro(container)
    fireEvent.change(slider(container, 0), { target: { value: '100' } })
    expect(ro(container)).not.toEqual(before)
    fireEvent.change(slider(container, 1), { target: { value: '0.01' } })
    expect(ro(container)).toContain('vacuous')
    fireEvent.change(slider(container, 2), { target: { value: '0' } })
    expect(ro(container)).toContain('DAgger cost = 37')
  })
  it('policy head lab shows the regression collapse at one step', () => {
    const { container } = mount(<PolicyHeadLab />)
    expect(ro(container)).toContain('8 steps')
    fireEvent.change(slider(container, 0), { target: { value: '1' } })
    expect(ro(container)).toContain('inside the obstacle: 100 percent')
    fireEvent.change(container.querySelector('select')!, { target: { value: 'mse' } })
    expect(ro(container)).toContain('MSE regression')
  })
  it('trials widget reacts to the trial count', () => {
    const { container } = mount(<TrialsVsConfidence />)
    expect(ro(container)).toContain('overlap')
    fireEvent.change(slider(container, 2), { target: { value: '200' } })
    expect(ro(container)).toContain('intervals are separate')
  })
  it('static figures render', () => {
    for (const ui of [<ClosedLoopFig key="a" />, <ChunkingFig key="b" />, <VideoPolicyFig key="c" />]) {
      const { container } = mount(ui)
      expect(container.querySelector('svg')).not.toBeNull()
      cleanup()
    }
  })
})
