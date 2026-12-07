import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { CosineSpread } from './CosineSpread'
import { ProjectionPlayground } from './ProjectionPlayground'
import { RowVectorContours } from './RowVectorContours'
import { LevelSets, TemplateMatchFig, ThreeSigns } from './figures'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 06 widgets', () => {
  it('ProjectionPlayground: Step and mode change the picture', () => {
    const { container } = wrap(<ProjectionPlayground />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Mode'), { target: { value: 'plane' } })
    expect(snapshot(container)).not.toBe(mid)
    expect(container.querySelector('.readout')!.textContent).toContain('Aᵀe')
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('b₃'), { target: { value: '1' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('ProjectionPlayground: a locked mode hides the selector and starts in that mode', () => {
    const { container } = wrap(<ProjectionPlayground only="plane" />)
    expect(screen.queryByLabelText('Mode')).toBeNull()
    expect(container.querySelector('.readout')!.textContent).toContain('Aᵀe')
    expect(container.querySelector('.readout')!.textContent).toMatch(/b = \(2(\.0+)?, 3(\.0+)?, 4/)
  })
  it('RowVectorContours: Step and the ramp toggle change the picture', () => {
    const { container } = wrap(<RowVectorContours />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.click(screen.getByLabelText('Color ramp (height field)'))
    expect(snapshot(container)).not.toBe(mid)
  })
  it('CosineSpread: Step, offset and centering change the histogram', () => {
    const { container } = wrap(<CosineSpread />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Shared offset κ'), { target: { value: '1' } })
    expect(snapshot(container)).not.toBe(mid)
    const m2 = snapshot(container)
    fireEvent.click(screen.getByLabelText('Subtract the mean vector'))
    expect(snapshot(container)).not.toBe(m2)
  })
  it('static figures render', () => {
    const { container } = wrap(
      <>
        <ThreeSigns />
        <LevelSets />
        <TemplateMatchFig />
      </>,
    )
    expect(container.querySelectorAll('svg').length).toBe(3)
  })
})
