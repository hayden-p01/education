import { act, cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { advancedModeStore } from '../app/advancedMode'
import { GoDeeper } from './GoDeeper'

const TO = '/advanced/lie-groups#why-you-cannot-add-rotations'
const ui = (
  <MemoryRouter>
    <GoDeeper to={TO}>It adds the proof.</GoDeeper>
  </MemoryRouter>
)

afterEach(() => {
  cleanup()
  act(() => advancedModeStore.set(false))
})

describe('GoDeeper', () => {
  it('renders nothing when advanced mode is off', () => {
    const { container } = render(ui)
    expect(container.innerHTML).toBe('')
  })
  it('renders a link with the target title when advanced mode is on', () => {
    act(() => advancedModeStore.set(true))
    render(ui)
    const a = screen.getByRole('link')
    expect(a.getAttribute('href')).toBe(TO)
    expect(a.textContent).toContain('Lie groups for rotations')
    expect(a.textContent).toContain('Why you cannot add rotations')
    expect(screen.getByText(/Go deeper · Advanced A6/)).toBeTruthy()
    expect(screen.getByText('It adds the proof.')).toBeTruthy()
  })
})

describe('GoDeeper with a bad target', () => {
  it('renders nothing for an unknown path', () => {
    act(() => advancedModeStore.set(true))
    const { container } = render(
      <MemoryRouter>
        <GoDeeper to="/advanced/nope#x">x</GoDeeper>
      </MemoryRouter>,
    )
    expect(container.innerHTML).toBe('')
  })
})
