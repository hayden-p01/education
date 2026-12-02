import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { BaSchur } from './BaSchur'
import { FillIn } from './FillIn'
import { SchurBlocks } from './SchurBlocks'
import { SparsityViewer } from './SparsityViewer'

const wrap = (el: React.ReactElement) => render(<MemoryRouter>{el}</MemoryRouter>)
const snap = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout, [class*="readout"]')?.textContent

afterEach(cleanup)

describe('A7 widgets render, and Step changes them', () => {
  it.each([
    ['SparsityViewer', <SparsityViewer key="a" />],
    ['FillIn', <FillIn key="b" />],
    ['SchurBlocks', <SchurBlocks key="c" />],
    ['BaSchur', <BaSchur key="d" />],
  ])('%s', (_n, el) => {
    const { container } = wrap(el)
    expect(container.querySelector('svg')).not.toBeNull()
    const before = snap(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snap(container)).not.toEqual(before)
  })
  it('sliders change the drawing', () => {
    for (const el of [<SparsityViewer key="a" />, <SchurBlocks key="c" />, <BaSchur key="d" />]) {
      const { container } = wrap(el)
      const before = snap(container)
      const r = container.querySelector('input[type=range]') as HTMLInputElement
      fireEvent.change(r, { target: { value: String(Number(r.max)) } })
      expect(snap(container)).not.toEqual(before)
      cleanup()
    }
  })
  it('fill-in: reversing the arrowhead removes fill-in at the end of the order', () => {
    const { container } = wrap(<FillIn />)
    expect(container.textContent).toContain('fill-in at the end of this order: 28')
    fireEvent.change(container.querySelectorAll('select')[1], { target: { value: 'reversed' } })
    expect(container.textContent).toContain('fill-in at the end of this order: 0')
  })
})
