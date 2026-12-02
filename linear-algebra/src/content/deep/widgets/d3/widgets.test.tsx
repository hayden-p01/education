import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { AttentionScale } from './AttentionScale'
import { LayerByLayer } from './LayerByLayer'
import { RankDial } from './RankDial'
import { AttentionShapes } from './figures'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson D3 widgets', () => {
  it('LayerByLayer: Step, weights, the second map and the probe change the picture', () => {
    const { container } = wrap(<LayerByLayer />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('w12'), { target: { value: '-1' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Second map W₂'), { target: { value: 'shear' } })
    expect(snapshot(container)).not.toBe(m2)
    const m3 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Probe x₁'), { target: { value: '-1.5' } })
    expect(snapshot(container)).not.toBe(m3)
  })
  it('AttentionScale: Step, d_k and the scale toggle change the heat map', () => {
    const { container } = wrap(<AttentionScale />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Key width d_k'), { target: { value: '3' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.click(screen.getByLabelText('Divide scores by √d_k'))
    expect(snapshot(container)).not.toBe(m2)
  })
  it('RankDial: Step, rank and spectrum change the picture', () => {
    const { container } = wrap(<RankDial />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Rank r'), { target: { value: '9' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Update spectrum'), { target: { value: 'flat' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('static figure renders', () => {
    const { container } = wrap(<AttentionShapes />)
    expect(container.querySelectorAll('svg').length).toBe(1)
  })
})
