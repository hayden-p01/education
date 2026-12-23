import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { App } from '../../app/App'
import { findMlRoute, ML_ROUTES } from '../../track/mlRoutes'
import { sentenceCount } from '../../track/sentenceCount'
import { FULL_PLAN } from '../fullPlan'
import { fullEntries } from '../registry'
import { snowmanEntries } from '.'

afterEach(cleanup)
// jsdom has no media queries
window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
window.scrollTo = () => {}

const app = (at: string) =>
  render(
    <MemoryRouter initialEntries={[at]}>
      <App />
    </MemoryRouter>,
  )

const LESSON = '/snowman/03-drawing-the-line'

describe('the track', () => {
  it('has the seven agreed lessons, building only on earlier ones', () => {
    expect(snowmanEntries.map((e) => e.path)).toEqual(ML_ROUTES.map((r) => r.path))
    snowmanEntries.forEach((e, i) => {
      expect(e.title).toBe(findMlRoute(e.path)!.title)
      const earlier = snowmanEntries.slice(0, i).map((x) => x.path)
      for (const p of [...(e.prereqs ?? []), ...(e.reminder?.here ?? [])]) expect(earlier, `${e.path} builds on ${p}`).toContain(p)
      if (e.reminder) expect(sentenceCount(e.reminder.text)).toBeLessThanOrEqual(2)
    })
  })
  it('only goes deeper into planned lessons', () => {
    const planned = new Set(FULL_PLAN.map((f) => f.path))
    for (const e of snowmanEntries) for (const p of e.deeper) expect(planned, `${e.path} -> ${p}`).toContain(p)
    for (const f of fullEntries) expect(planned).toContain(f.path)
  })
  it('estimates written lessons at 15 minutes or less', () => {
    for (const e of snowmanEntries.filter((x) => x.Component)) {
      expect(e.minutes, e.path).toBeGreaterThan(5)
      expect(e.minutes, e.path).toBeLessThanOrEqual(15)
    }
  })
})

describe('the app', () => {
  it('opens on the track, with no switch', async () => {
    app('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Lines to Layers' })).toBeDefined()
    expect(screen.queryByRole('navigation', { name: 'Lesson list' })).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Full' })).toBeNull()
    expect(screen.queryByText('Coming soon')).toBeNull()
  })
  it.each(snowmanEntries.filter((e) => e.Component && e.number !== '03'))('renders $path with ids that match its table of contents', async (entry) => {
    const { container } = app(entry.path)
    await screen.findByText('Show one way to say it', {}, { timeout: 4000 })
    expect([...container.querySelectorAll('.prose h3')].map((h) => h.id)).toEqual(entry.headings.map((h) => h.id))
    expect(container.querySelector('details.peek')!.hasAttribute('open')).toBe(false)
    const ids = [...container.querySelectorAll('[id]')].map((e) => e.id)
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
  })
  it('renders lesson 03 in the agreed order, with ids that match its table of contents', async () => {
    const { container } = app(LESSON)
    await screen.findByTestId('mistakes', {}, { timeout: 4000 })
    const entry = snowmanEntries[2]
    expect([...container.querySelectorAll('.prose h3')].map((h) => h.id)).toEqual(entry.headings.map((h) => h.id))
    const order = ['#draw-the-line', '.analogy-main', '.analogy-breaks', '#new-arrivals', '.trust', '.tell', 'details.peek']
    const nodes = order.map((s) => container.querySelector(s)!)
    nodes.slice(1).forEach((n, i) => expect(nodes[i].compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING, order[i + 1]).toBeTruthy())
    expect(container.querySelector('details.peek')!.hasAttribute('open')).toBe(false)
    expect(container.querySelector('.katex-error')).toBeNull()
    expect(container.querySelector('.prose .code')).toBeNull()
  })
  it('counts mistakes as the reader moves the line, and names a lemon', async () => {
    const { container } = app(LESSON)
    await screen.findByTestId('mistakes', {}, { timeout: 4000 })
    const count = () => Number(screen.getByTestId('mistakes').textContent)
    const before = count()
    const slider = screen.getByRole('slider', { name: 'Where the line cuts length' })
    for (let i = 0; i < 40; i++) fireEvent.keyDown(slider, { key: 'ArrowLeft' })
    expect(count()).not.toBe(before)
    fireEvent.click(screen.getByRole('button', { name: 'Show me a best line' }))
    expect(count()).toBe(5)
    fireEvent.click(screen.getByRole('button', { name: '2. Color only' }))
    fireEvent.click(screen.getByRole('button', { name: 'Show me a best line' }))
    expect(count()).toBe(8)
    fireEvent.click(screen.getByRole('button', { name: '3. Both' }))
    fireEvent.click(screen.getByRole('button', { name: 'Show me a best line' }))
    expect(count()).toBe(1)
    expect(container.querySelectorAll('#draw-the-line [data-wrong]')).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: 'A lemon' }))
    expect(container.querySelector('.verdict')!.textContent).toContain('“Banana.”')
    expect(container.querySelector('.verdict')!.textContent).toContain('it is a lemon')
  })
})
