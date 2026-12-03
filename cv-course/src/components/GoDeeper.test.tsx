import { act, cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { advancedModeStore } from '../app/advancedMode'
import { findEntry } from '../content/registry'
import { GoDeeper } from './GoDeeper'

const TO = '/course/02a-1-fourier-and-aliasing#the-convolution-theorem'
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
    expect(a.textContent).toContain('Fourier and aliasing')
    expect(a.textContent).toContain('The convolution theorem')
    expect(screen.getByText(/Go deeper · Advanced 02A\.1/)).toBeTruthy()
    expect(screen.getByText('It adds the proof.')).toBeTruthy()
  })
})

describe('GoDeeper targets in core pages', () => {
  const sources = import.meta.glob('../content/part*/pages/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
  const targets = Object.entries(sources).flatMap(([f, src]) => [...src.matchAll(/<GoDeeper to="([^"]+)"/g)].map((m) => ({ f, to: m[1] })))
  it('finds 18 callouts', () => {
    expect(targets).toHaveLength(18)
  })
  it('points each at an advanced page and one of its headings', () => {
    for (const { f, to } of targets) {
      const [path, hash] = to.split('#')
      const e = findEntry(path)
      expect(e, `${f} -> ${to}`).toBeDefined()
      expect(e!.track, to).toBe('advanced')
      expect(e!.headings.map((h) => h.id), to).toContain(hash)
    }
  })
})
