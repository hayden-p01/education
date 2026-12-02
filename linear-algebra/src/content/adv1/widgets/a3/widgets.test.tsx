import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { DepthBound } from './DepthBound'
import { NormEllipse } from './NormEllipse'
import { PowerStep } from './PowerStep'

const wrap = (el: React.ReactElement) => render(<MemoryRouter>{el}</MemoryRouter>)
const snap = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout, [class*="readout"]')?.textContent

afterEach(cleanup)

describe('A3 widgets render, and Step changes them', () => {
  it.each([
    ['NormEllipse', <NormEllipse key="a" />],
    ['DepthBound', <DepthBound key="b" />],
    ['PowerStep', <PowerStep key="c" />],
  ])('%s', (_n, el) => {
    const { container } = wrap(el)
    expect(container.querySelector('svg')).not.toBeNull()
    const before = snap(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snap(container)).not.toEqual(before)
  })
  it('selects, toggles and inputs change the drawing', () => {
    let r = wrap(<NormEllipse />)
    let before = snap(r.container)
    fireEvent.change(r.container.querySelector('select')!.parentElement!.parentElement!.querySelectorAll('select')[1], { target: { value: 'one' } })
    expect(snap(r.container)).not.toEqual(before)
    before = snap(r.container)
    fireEvent.change(screen.getByLabelText('a12'), { target: { value: '0.5' } })
    expect(snap(r.container)).not.toEqual(before)
    cleanup()
    r = wrap(<DepthBound />)
    before = snap(r.container)
    fireEvent.change(r.container.querySelector('select')!, { target: { value: 'orthogonal' } })
    expect(snap(r.container)).not.toEqual(before)
    cleanup()
    r = wrap(<PowerStep />)
    before = snap(r.container)
    fireEvent.click(r.container.querySelector('input[type=checkbox]')!)
    expect(snap(r.container)).not.toEqual(before)
  })
})
