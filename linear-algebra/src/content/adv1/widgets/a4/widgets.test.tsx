import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { PipelineFig } from './figures'
import { Oversampling } from './Oversampling'
import { PowerIter } from './PowerIter'
import { SketchLS } from './SketchLS'
import { TwoStage } from './TwoStage'

const wrap = (el: React.ReactElement) => render(<MemoryRouter>{el}</MemoryRouter>)
const snap = (c: HTMLElement) => [...c.querySelectorAll('svg')].map((s) => s.innerHTML).join('|') + (c.querySelector('.readout, [class*="readout"]')?.textContent ?? '')

afterEach(cleanup)

describe('A4 widgets render, and Step changes them', () => {
  it.each([
    ['TwoStage', <TwoStage key="a" />],
    ['Oversampling', <Oversampling key="b" />],
    ['PowerIter', <PowerIter key="c" />],
    ['SketchLS', <SketchLS key="d" />],
  ])('%s', (_n, el) => {
    const { container } = wrap(el)
    expect(container.querySelector('svg')).not.toBeNull()
    const before = snap(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snap(container)).not.toEqual(before)
  }, 30000) // SketchLS fits ten sketches per size on 2000 points; allow for a busy machine.
  it.each([
    ['TwoStage', <TwoStage key="a" />],
    ['Oversampling', <Oversampling key="b" />],
    ['PowerIter', <PowerIter key="c" />],
    ['SketchLS', <SketchLS key="d" />],
  ])('inputs change the drawing: %s', (_n, el) => {
    {
      const { container } = wrap(el)
      const before = snap(container)
      const sliders = [...container.querySelectorAll('input[type=range]')] as HTMLInputElement[]
      const last = sliders[sliders.length - 1]
      fireEvent.change(last, { target: { value: String(Number(last.max) - 1 > Number(last.value) ? Number(last.max) - 1 : Number(last.min)) } })
      expect(snap(container)).not.toEqual(before)
    }
  }, 30000)
  it('toggle and selects change the drawing', () => {
    const { container } = wrap(<PowerIter />)
    fireEvent.change(container.querySelector('input[type=range]')!, { target: { value: '4' } })
    const before = snap(container)
    fireEvent.click(container.querySelector('input[type=checkbox]')!)
    expect(snap(container)).not.toEqual(before)
  })
  it('renders the figure', () => {
    const { container } = wrap(<PipelineFig />)
    expect(container.querySelector('svg')).not.toBeNull()
  })
})
