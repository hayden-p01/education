import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { SpanExplorer } from './SpanExplorer'
import { TwoGrids } from './TwoGrids'
import { VectorOps } from './VectorOps'

afterEach(cleanup)
const mount = (el: React.ReactElement) => render(<MemoryRouter>{el}</MemoryRouter>)

describe.each([
  ['VectorOps', <VectorOps key="a" />],
  ['SpanExplorer', <SpanExplorer key="b" />],
  ['TwoGrids', <TwoGrids key="c" />],
])('%s', (_name, el) => {
  it('renders an svg and Step changes the drawing or readout', () => {
    const { container } = mount(el)
    expect(container.querySelector('svg')).not.toBeNull()
    const before = container.innerHTML
    fireEvent.click(screen.getByRole('button', { name: /Step/ }))
    expect(container.innerHTML).not.toBe(before)
  })
})

describe('SpanExplorer 3D', () => {
  it('switches mode', () => {
    const { container } = mount(<SpanExplorer />)
    const before = container.innerHTML
    fireEvent.change(screen.getByLabelText('Space'), { target: { value: '3D' } })
    expect(container.innerHTML).not.toBe(before)
    expect(container.textContent).toContain('a3')
  })
})
