import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { HandWorkedFig } from './figures'
import { LocalBowl } from './LocalBowl'
import { NewtonTrap } from './NewtonTrap'
import { OptimizerRace } from './OptimizerRace'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => Array.from(c.querySelectorAll('svg')).map((s) => s.innerHTML).join('|') + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 16A widgets', () => {
  it('LocalBowl: Step, direction and angle change the picture', () => {
    const { container } = wrap(<LocalBowl />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Slice direction'), { target: { value: 'steep' } })
    expect(snapshot(container)).not.toBe(mid)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Custom angle'), { target: { value: '90' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('OptimizerRace: Step, kappa, method and step rule change the picture', () => {
    const { container } = wrap(<OptimizerRace />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const a = snapshot(container)
    fireEvent.change(screen.getByLabelText('Condition number κ'), { target: { value: '0.5' } })
    expect(snapshot(container)).not.toBe(a)
    const b = snapshot(container)
    fireEvent.change(screen.getByLabelText('Method'), { target: { value: 'newton' } })
    expect(snapshot(container)).not.toBe(b)
    const c = snapshot(container)
    fireEvent.change(screen.getByLabelText('Gradient step'), { target: { value: 'safe' } })
    expect(snapshot(container)).not.toBe(c)
  })
  it('NewtonTrap: Step, start and method change the picture', () => {
    const { container } = wrap(<NewtonTrap />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const a = snapshot(container)
    fireEvent.change(screen.getByLabelText('Start'), { target: { value: 'near' } })
    expect(snapshot(container)).not.toBe(a)
    const b = snapshot(container)
    fireEvent.change(screen.getByLabelText('Method'), { target: { value: 'gd' } })
    expect(snapshot(container)).not.toBe(b)
  })
  it('hand-worked figure renders', () => {
    const { container } = wrap(<HandWorkedFig />)
    expect(container.querySelectorAll('svg').length).toBe(1)
  })
})
