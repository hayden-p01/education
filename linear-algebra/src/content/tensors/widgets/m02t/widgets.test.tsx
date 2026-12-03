import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { updateNb } from '../../../../components/py/store'
import { notebook } from '../../../../components/py/notebook'
import { BroadcastVisualizer, LinkedBroadcast } from './BroadcastVisualizer'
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
  it('LinkedBroadcast: follows the shapes of two notebook variables', () => {
    const nb = notebook({ id: 'test-linked', title: 't', lesson: '/course/02t-arrays-and-tensors', steps: [{ id: 's', title: 's', code: 'x = 1' }] })
    const { container } = wrap(<LinkedBroadcast nb={nb} a="p" b="q" />)
    expect(container.querySelector('.readout')!.textContent).toContain('(8, 8)')
    act(() =>
      updateNb(nb, () => ({
        values: {
          p: { kind: 'ndarray', shape: [5], dtype: 'float64', data: [], dataShape: [5], size: 5 },
          q: { kind: 'ndarray', shape: [5, 1], dtype: 'float64', data: [], dataShape: [5, 1], size: 5 },
        },
      })),
    )
    const text = container.querySelector('.readout')!.textContent!
    expect(text).toContain('Following your cell')
    expect(text).toContain('(5, 5)')
  })
})
