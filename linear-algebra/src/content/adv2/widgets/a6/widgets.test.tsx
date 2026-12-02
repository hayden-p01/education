import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { AddRotations } from './AddRotations'
import { AxisAngle } from './AxisAngle'
import { FlowExp } from './FlowExp'
import { ManifoldFit } from './ManifoldFit'
import { RetractFig } from './figures'

const wrap = (el: React.ReactElement) => render(<MemoryRouter>{el}</MemoryRouter>)
const snap = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout, [class*="readout"]')?.textContent

afterEach(cleanup)

describe('A6 widgets render, and Step changes them', () => {
  it.each([
    ['AddRotations', <AddRotations key="a" />],
    ['AxisAngle', <AxisAngle key="b" />],
    ['FlowExp', <FlowExp key="c" />],
    ['ManifoldFit', <ManifoldFit key="d" />],
  ])('%s', (_n, el) => {
    const { container } = wrap(el)
    expect(container.querySelector('svg')).not.toBeNull()
    const before = snap(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snap(container)).not.toEqual(before)
  })
  it('inputs change the drawing', () => {
    const { container } = wrap(<AxisAngle />)
    const before = snap(container)
    fireEvent.change(container.querySelector('input[type=range]')!, { target: { value: '200' } })
    expect(snap(container)).not.toEqual(before)
  })
  it('renders the figure', () => {
    const { container } = wrap(<RetractFig />)
    expect(container.querySelector('svg')).not.toBeNull()
  })
})
