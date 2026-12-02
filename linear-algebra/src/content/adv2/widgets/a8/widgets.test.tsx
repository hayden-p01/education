import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { BlackBox } from './BlackBox'
import { PowerRace } from './PowerRace'
import { RitzValues } from './RitzValues'
import { SdVsCg } from './SdVsCg'

const wrap = (el: React.ReactElement) => render(<MemoryRouter>{el}</MemoryRouter>)
const snap = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout, [class*="readout"]')?.textContent

afterEach(cleanup)

describe('A8 widgets render, and Step and inputs change them', () => {
  it.each([
    ['BlackBox', <BlackBox key="a" />],
    ['PowerRace', <PowerRace key="b" />],
    ['SdVsCg', <SdVsCg key="c" />],
    ['RitzValues', <RitzValues key="d" />],
  ])('%s Step', (_n, el) => {
    const { container } = wrap(el)
    expect(container.querySelector('svg')).not.toBeNull()
    const before = snap(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snap(container)).not.toEqual(before)
  })
  it.each([
    ['BlackBox', <BlackBox key="a" />],
    ['PowerRace', <PowerRace key="b" />],
    ['SdVsCg', <SdVsCg key="c" />],
  ])('%s slider', (_n, el) => {
    const { container } = wrap(el)
    const before = snap(container)
    const r = container.querySelectorAll('input[type=range]')[0] as HTMLInputElement
    fireEvent.change(r, { target: { value: String(Number(r.max) * 0.6) } })
    expect(snap(container)).not.toEqual(before)
  })
  it('PowerRace spectrum select and RitzValues toggle', () => {
    const a = wrap(<PowerRace />)
    const before = snap(a.container)
    fireEvent.change(a.container.querySelector('select')!, { target: { value: 'separated' } })
    expect(snap(a.container)).not.toEqual(before)
    cleanup()
    const b = wrap(<RitzValues />)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    const mid = snap(b.container)
    fireEvent.click(b.container.querySelector('input[type=checkbox]')!)
    expect(snap(b.container)).not.toEqual(mid)
  })
  it('SdVsCg curves mode', () => {
    const { container } = wrap(<SdVsCg />)
    fireEvent.change(container.querySelector('select')!, { target: { value: 'curves' } })
    const before = snap(container)
    fireEvent.click(container.querySelector('input[type=checkbox]')!)
    expect(snap(container)).not.toEqual(before)
  })
})
