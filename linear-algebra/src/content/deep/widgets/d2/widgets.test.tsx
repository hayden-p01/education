import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { BasisBuilder } from './BasisBuilder'
import { ConvolutionTwoWays } from './ConvolutionTwoWays'
import { ShiftSpinner } from './ShiftSpinner'
import { AliasFig, CirculantFig, FftSplitFig, RootsFig, ScanFig, ShiftMatrixFig } from './figures'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson D2 widgets', () => {
  it('BasisBuilder: Step, view, signal and slider change the picture', () => {
    const { container } = wrap(<BasisBuilder />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Basis vector shown as'), { target: { value: 'samples' } })
    expect(snapshot(container)).not.toBe(mid)
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Signal'), { target: { value: 'step' } })
    expect(snapshot(container)).not.toBe(m2)
    fireEvent.change(screen.getByLabelText('Frequency groups added'), { target: { value: '5' } })
    expect(container.querySelector('.readout')!.textContent).toContain('zero: all 8 coordinates used')
  })
  it('ShiftSpinner: Step, slider and signal change the picture', () => {
    const { container } = wrap(<ShiftSpinner />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Shift s (places later)'), { target: { value: '3' } })
    expect(snapshot(container)).not.toBe(mid)
    expect(container.querySelector('.readout')!.textContent).toContain('shift s = 3')
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Signal'), { target: { value: 'tone' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('ConvolutionTwoWays: Step, strength, filter and signal change the picture; strength 1 blur is singular', () => {
    const { container } = wrap(<ConvolutionTwoWays />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    fireEvent.change(screen.getByLabelText('Filter strength t'), { target: { value: '1' } })
    expect(container.querySelector('.readout')!.textContent).toContain('C is singular')
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Filter'), { target: { value: 'wide' } })
    expect(snapshot(container)).not.toBe(m1)
    expect(container.querySelector('.readout')!.textContent).toContain('condition number')
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Signal'), { target: { value: 'spike' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('static figures render', () => {
    const { container } = wrap(
      <>
        <ScanFig />
        <RootsFig />
        <AliasFig />
        <ShiftMatrixFig />
        <CirculantFig />
        <FftSplitFig />
      </>,
    )
    expect(container.querySelectorAll('svg').length).toBe(6)
  })
})
