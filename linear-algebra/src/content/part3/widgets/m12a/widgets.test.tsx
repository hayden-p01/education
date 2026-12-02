import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { StretchFinder } from './StretchFinder'
import { SubspaceMap } from './SubspaceMap'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 12A widgets', () => {
  it('StretchFinder: Step, slider, toggle, matrix cell change the picture', () => {
    const { container } = wrap(<StretchFinder />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const m1 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Input angle'), { target: { value: '200' } })
    expect(snapshot(container)).not.toBe(m1)
    const m2 = snapshot(container)
    fireEvent.click(screen.getByLabelText('Show eigenvectors of AᵀA'))
    expect(snapshot(container)).not.toBe(m2)
    const m3 = snapshot(container)
    fireEvent.change(screen.getByLabelText('a22'), { target: { value: '3' } })
    expect(snapshot(container)).not.toBe(m3)
  })
  it('SubspaceMap: Step and shape change the picture', () => {
    const { container } = wrap(<SubspaceMap />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Matrix'), { target: { value: 'tall' } })
    expect(snapshot(container)).not.toBe(mid)
  })
})
