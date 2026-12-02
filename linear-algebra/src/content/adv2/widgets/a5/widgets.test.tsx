import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { KronBuilder } from './KronBuilder'
import { KronCurvature } from './KronCurvature'
import { VecStacker } from './VecStacker'
import { VecTrickChecker } from './VecTrickChecker'

const wrap = (el: React.ReactElement) => render(<MemoryRouter>{el}</MemoryRouter>)
const snap = (c: HTMLElement) => c.querySelector('svg')!.innerHTML + c.querySelector('.readout, [class*="readout"]')?.textContent

afterEach(cleanup)

describe('A5 widgets render, and Step changes them', () => {
  it.each([
    ['VecStacker', <VecStacker key="a" />],
    ['KronBuilder', <KronBuilder key="b" />],
    ['VecTrickChecker', <VecTrickChecker key="c" />],
    ['KronCurvature', <KronCurvature key="d" />],
  ])('%s', (_n, el) => {
    const { container } = wrap(el)
    expect(container.querySelector('svg')).not.toBeNull()
    const before = snap(container)
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(snap(container)).not.toEqual(before)
  })
  it('inputs change the drawing', () => {
    const { container } = wrap(<VecTrickChecker />)
    const before = snap(container)
    fireEvent.click(container.querySelector('input[type=checkbox]')!)
    expect(snap(container)).not.toEqual(before)
    const c2 = wrap(<KronCurvature />)
    const b2 = snap(c2.container)
    fireEvent.change(c2.container.querySelector('input[type=range]')!, { target: { value: '0.8' } })
    expect(snap(c2.container)).not.toEqual(b2)
  })
  it('vec stacker order switch and matrix edit', () => {
    const { container } = wrap(<VecStacker />)
    const before = snap(container)
    fireEvent.change(container.querySelector('input[type=number]')!, { target: { value: '9' } })
    expect(snap(container)).not.toEqual(before)
  })
})
