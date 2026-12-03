import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { lazy } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { KeyIdea } from '../components'
import type { RouteEntry } from '../content/types'
import { PageShell } from './PageShell'
import { skimModeStore } from './skimMode'

afterEach(() => {
  cleanup()
  skimModeStore.set(false)
  localStorage.clear()
})

function Stub() {
  return (
    <div className="mXX">
      <h3>Section</h3>
      <p>Long prose.</p>
      <KeyIdea id="three-faces">
        <p>Idea body.</p>
      </KeyIdea>
    </div>
  )
}
const entry: RouteEntry = {
  path: '/course/zz-stub',
  group: 'course',
  order: 99,
  number: 'ZZ',
  title: 'Stub lesson',
  headings: [],
  Component: lazy(() => Promise.resolve({ default: Stub })),
}
const shell = () => (
  <MemoryRouter initialEntries={["/course/zz-stub"]}>
    <PageShell entry={entry} />
  </MemoryRouter>
)

describe('lesson page marks', () => {
  it('toggles data-skim on the prose, shows a notice, and persists under the prefixed key', async () => {
    const { container } = render(shell())
    await screen.findByText('Idea body.')
    const prose = container.querySelector('.prose')!
    expect(prose.hasAttribute('data-skim')).toBe(false)
    fireEvent.click(screen.getByRole('switch', { name: /Skim: key ideas only/ }))
    expect(prose.getAttribute('data-skim')).toBe('on')
    expect(localStorage.getItem('linear-algebra-skim-mode')).toBe('1')
    expect(container.querySelector('.skim-notice')?.textContent).toContain('Skim mode: showing headings, key ideas, figures and checks.')
    fireEvent.click(screen.getByRole('button', { name: 'Show the full lesson' }))
    expect(prose.hasAttribute('data-skim')).toBe(false)
    expect(localStorage.getItem('linear-algebra-skim-mode')).toBe('0')
    expect(container.querySelector('.skim-notice')).toBeNull()
  })
  it('lists the key ideas in the margin mini-map once the lazy page has rendered', async () => {
    const { container } = render(shell())
    await screen.findByText('Idea body.')
    const links = await screen.findAllByRole('link', { name: 'A vector has three faces' })
    expect(links).toHaveLength(2) // margin mini-map, plus the fold shown on narrow screens
    const link = container.querySelector('.page-toc .toc-ideas a')!
    expect(link.getAttribute('href')).toBe('/course/zz-stub#idea-three-faces')
    expect(container.querySelector('.page-toc .toc-ideas')).not.toBeNull()
  })
})
