import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { CameraBuilder } from './CameraBuilder'
import { DecompositionStepper } from './DecompositionStepper'
import { DltLab } from './DltLab'
import { ChainFig, PinholeFig } from './figures'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snap = (c: HTMLElement) => c.innerHTML + (c.querySelector('.readout')?.textContent ?? '')

afterEach(cleanup)

describe('D1 widgets', () => {
  it('CameraBuilder: Step, sliders and modes change the picture', () => {
    const { container } = wrap(<CameraBuilder />)
    const b = snap(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    const s1 = snap(container)
    expect(s1).not.toBe(b)
    fireEvent.change(screen.getByLabelText('Focal length f'), { target: { value: '1000' } })
    const s2 = snap(container)
    expect(s2).not.toBe(s1)
    fireEvent.change(screen.getByLabelText('Mode'), { target: { value: 'ray' } })
    const s3 = snap(container)
    expect(s3).not.toBe(s2)
    fireEvent.change(screen.getByLabelText('Depth Z'), { target: { value: '9' } })
    expect(snap(container)).not.toBe(s3)
    expect(container.querySelector('.readout')!.textContent).toContain('P X projects to (400.00, 200.00)')
    fireEvent.change(screen.getByLabelText('Mode'), { target: { value: 'planes' } })
    expect(container.querySelector('.readout')!.textContent).toContain('p3 =')
  })
  it('DecompositionStepper: Step, sliders and the sign toggle change the readout', () => {
    const { container } = wrap(<DecompositionStepper />)
    const b = snap(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    const s1 = snap(container)
    expect(s1).not.toBe(b)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.querySelector('.readout')!.textContent).toContain('sign used is +')
    fireEvent.change(screen.getByLabelText('Given'), { target: { value: 'minus' } })
    expect(container.querySelector('.readout')!.textContent).toContain('sign used is -')
    const s2 = snap(container)
    fireEvent.change(screen.getByLabelText('fx'), { target: { value: '1000' } })
    expect(snap(container)).not.toBe(s2)
  })
  it('DltLab: Step, toggles and sliders change the picture', () => {
    const { container } = wrap(<DltLab />)
    const b = snap(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    const s1 = snap(container)
    expect(s1).not.toBe(b)
    fireEvent.click(screen.getByLabelText('Normalize first'))
    const s2 = snap(container)
    expect(s2).not.toBe(s1)
    fireEvent.click(screen.getByLabelText('All points on one wall (Z = 0)'))
    expect(container.querySelector('.readout')!.textContent).toContain('Flat scene')
    fireEvent.change(screen.getByLabelText('Points'), { target: { value: '12' } })
    expect(container.querySelector('.readout')!.textContent).toContain('A is 24 by 12')
  })
  it('figures render', () => {
    const { container } = wrap(
      <>
        <PinholeFig />
        <ChainFig />
      </>,
    )
    expect(container.querySelectorAll('svg').length).toBe(2)
  })
})
