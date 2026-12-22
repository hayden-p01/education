import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { GramSchmidtStepper } from './GramSchmidtStepper'
import { RigidMapExplorer } from './RigidMapExplorer'
import { RotationComposer } from './RotationComposer'
import { MirrorFig, RopeFig, RulersFig } from './figures'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 08 widgets', () => {
  it('RigidMapExplorer: Step, mode and slant change the picture', () => {
    const { container } = wrap(<RigidMapExplorer />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Map'), { target: { value: 'reflection' } })
    expect(snapshot(container)).not.toBe(mid)
    expect(container.querySelector('.readout')!.textContent).toContain('det Q = -1.00')
    fireEvent.change(screen.getByLabelText('Map'), { target: { value: 'slanted' } })
    const m2 = snapshot(container)
    expect(container.querySelector('.readout')!.textContent).toContain('not orthogonal')
    fireEvent.change(screen.getByLabelText('Slant'), { target: { value: '1' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('GramSchmidtStepper: Step, mode and squash change the picture', () => {
    const { container } = wrap(<GramSchmidtStepper />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Squash toward parallel'), { target: { value: '0.9' } })
    expect(snapshot(container)).not.toBe(mid)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Vectors'), { target: { value: 'space' } })
    expect(snapshot(container)).not.toBe(m2)
    fireEvent.change(screen.getByLabelText('View angle'), { target: { value: '40' } })
    fireEvent.change(screen.getByLabelText('Step'), { target: { value: '7' } })
    expect(container.querySelector('.readout')!.textContent).toContain('r₁₁ r₂₂ r₃₃')
  })
  it('RotationComposer: Step, angles and gimbal mode change the picture', () => {
    const { container } = wrap(<RotationComposer />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText(/Turn about x/), { target: { value: '45' } })
    expect(snapshot(container)).not.toBe(mid)
    fireEvent.change(screen.getByLabelText('Mode'), { target: { value: 'gimbal' } })
    expect(container.querySelector('.readout')!.textContent).toContain('gimbal lock')
    const g = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(g)
    const g2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Roll'), { target: { value: '-40' } })
    expect(snapshot(container)).not.toBe(g2)
  })
  it('static figures render', () => {
    const { container } = wrap(
      <>
        <MirrorFig />
        <RulersFig />
        <RopeFig />
      </>,
    )
    expect(container.querySelectorAll('svg').length).toBe(3)
  })
})
