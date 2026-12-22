import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { BasisPath } from './BasisPath'
import { FramesPlayground } from './FramesPlayground'
import { SameMap } from './SameMap'
import { DctBasisFig, OneArrowFig } from './figures'
import { notebook } from '../../../../components/py/notebook'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 09 widgets', () => {
  it('BasisPath: Step and the basis menus change the picture', () => {
    const { container } = wrap(<BasisPath />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Basis B'), { target: { value: 'parallel' } })
    expect(snapshot(container)).not.toBe(mid)
  })
  it('SameMap: Step, tilt and map change the readout', () => {
    const { container } = wrap(<SameMap />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText(/Extra tilt/), { target: { value: '20' } })
    expect(snapshot(container)).not.toBe(mid)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Map'), { target: { value: 'rotation' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('FramesPlayground: Step, heading and wrong-guess toggle change the picture', () => {
    const { container } = wrap(<FramesPlayground />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Camera heading'), { target: { value: '40' } })
    expect(snapshot(container)).not.toBe(mid)
    const m2 = snapshot(container)
    fireEvent.click(screen.getByLabelText(/wrong guess/))
    expect(snapshot(container)).not.toBe(m2)
  })
  it('DCT figure and the one-arrow figure render', () => {
    expect(wrap(<DctBasisFig />).container.querySelectorAll('svg').length).toBe(1)
    cleanup()
    expect(wrap(<OneArrowFig />).container.querySelectorAll('svg').length).toBe(1)
  })
  it('legends name the colour roles, and nothing says eigen', () => {
    for (const ui of [<BasisPath key="a" />, <SameMap key="b" />, <FramesPlayground key="c" />]) {
      const { container } = wrap(ui)
      expect(container.querySelectorAll('.m09-legend li').length).toBeGreaterThanOrEqual(3)
      expect(container.textContent?.toLowerCase()).not.toContain('eigen')
      cleanup()
    }
  })
  it('followers render without a run (no value yet) and offer their own option', () => {
    const nb = notebook({ id: 'm09-test', title: 't', lesson: '/course/09-change-of-basis', steps: [{ id: 's', title: 's', code: 'x = 1' }] })
    const a = wrap(<BasisPath follow={{ nb, x: 'x', B: 'B' }} />)
    expect(screen.getByLabelText('Basis B').innerHTML).toContain('From the cell')
    a.unmount()
    wrap(<SameMap follow={{ nb, name: 'A' }} />)
    expect(screen.getByLabelText('Map').innerHTML).toContain('from the cell')
  })
})
