import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { IkArm } from './IkArm'
import { ZoomUntilLinear } from './ZoomUntilLinear'
import { ChainFig, PolarCellsFig } from './figures'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 14 widgets', () => {
  it('ZoomUntilLinear: Step, sliders and the map select change the picture', () => {
    const { container } = wrap(<ZoomUntilLinear />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Point x'), { target: { value: '-0.5' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Map'), { target: { value: 'kink' } })
    expect(snapshot(container)).not.toBe(m2)
    expect(container.querySelector('.readout')!.textContent).toContain('kink')
  })
  it('IkArm: Step, start pose and damping change the picture', () => {
    const { container } = wrap(<IkArm />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Start elbow bend'), { target: { value: '5' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Damping λ'), { target: { value: '0.3' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('static figures render', () => {
    const { container } = wrap(
      <>
        <ChainFig />
        <PolarCellsFig />
      </>,
    )
    expect(container.querySelectorAll('svg').length).toBe(2)
  })
})
