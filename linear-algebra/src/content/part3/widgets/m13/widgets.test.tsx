import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { PcaCloud } from './PcaCloud'
import { ScreeRank } from './ScreeRank'
import { WrongAxis } from './WrongAxis'
import { LoraFig } from './figures'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + [...c.querySelectorAll('svg')].map((s) => s.innerHTML).join('') + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 13 widgets', () => {
  it('PcaCloud: Step, sliders and snap change the picture', () => {
    const { container } = wrap(<PcaCloud />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Cloud tilt'), { target: { value: '90' } })
    expect(snapshot(container)).not.toBe(mid)
    const m2 = snapshot(container)
    fireEvent.click(screen.getByLabelText('Snap to the best line (PC1)'))
    expect(snapshot(container)).not.toBe(m2)
  })
  it('ScreeRank: Step, data and centering change the picture', () => {
    const { container } = wrap(<ScreeRank />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Data'), { target: { value: 'noise' } })
    expect(snapshot(container)).not.toBe(mid)
    const m2 = snapshot(container)
    fireEvent.click(screen.getByLabelText('Center the columns first (PCA)'))
    expect(snapshot(container)).not.toBe(m2)
  })
  it('WrongAxis: Step, axis and gap change the picture', () => {
    const { container } = wrap(<WrongAxis />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Project on'), { target: { value: 'pc2' } })
    expect(snapshot(container)).not.toBe(mid)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Class gap'), { target: { value: '0.2' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('static figure renders', () => {
    const { container } = wrap(<LoraFig />)
    expect(container.querySelectorAll('svg').length).toBe(1)
  })
})
