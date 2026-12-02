import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { BroadcastVisualizer } from './BroadcastVisualizer'
import { EinsumTranslator } from './EinsumTranslator'
import { MemoryLayout } from './MemoryLayout'

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>)
const snapshot = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout')!.textContent

afterEach(cleanup)

describe('lesson 02T widgets', () => {
  it('MemoryLayout: Step and operation change the picture', () => {
    const { container } = wrap(<MemoryLayout />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Operation'), { target: { value: 'treshape' } })
    expect(snapshot(container)).not.toBe(mid)
    expect(container.querySelector('.readout')!.textContent).toContain('copy yes')
  })
  it('BroadcastVisualizer: Step, example and typing change the picture', () => {
    const { container } = wrap(<BroadcastVisualizer />)
    expect(container.querySelector('.readout')!.textContent).toContain('(8, 8)')
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Example'), { target: { value: 'err' } })
    expect(snapshot(container)).not.toBe(mid)
    expect(container.querySelector('.readout')!.textContent).toContain('ValueError')
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Shape B'), { target: { value: '(3,)' } })
    expect(snapshot(container)).not.toBe(m2)
  })
  it('EinsumTranslator: Step, formula and typing change the picture', () => {
    const { container } = wrap(<EinsumTranslator />)
    const before = snapshot(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snapshot(container)).not.toBe(before)
    const mid = snapshot(container)
    fireEvent.change(screen.getByLabelText('Formula'), { target: { value: 'attn' } })
    expect(snapshot(container)).not.toBe(mid)
    expect(container.querySelector('.readout')!.textContent).toContain('(2, 4, 6, 7)')
    const m2 = snapshot(container)
    fireEvent.change(screen.getByLabelText('Einsum string'), { target: { value: 'bhqd,bhkd->bhq' } })
    expect(snapshot(container)).not.toBe(m2)
  })
})
