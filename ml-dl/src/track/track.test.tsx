// Framework behaviour, with fixtures only, so it travels with src/track.
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { TrackContext } from './context'
import { Analogy, NewWord, Peek } from './lesson'
import { SimplerVersion } from './SimplerVersion'
import { TrackPage } from './TrackPage'
import { TrackSwitch } from './TrackSwitch'
import { makeTrack, type Track } from './trackRegistry'
import type { FullRef, TrackEntry } from './types'

afterEach(cleanup)

const Body = () => <p>Lesson body</p>
const entries: TrackEntry[] = [
  { path: '/snowman/a', number: '01', title: 'A?', idea: 'idea A', headings: [], deeper: ['/course/01-x', '/course/09-not-yet'], Component: Body },
  { path: '/snowman/b', number: '02', title: 'B?', idea: 'idea B', headings: [], deeper: ['/course/01-x'] },
]
const full: FullRef[] = [{ path: '/course/01-x', number: '01', title: 'Full X' }]
const config = { progressKey: 'fixture-progress', courseName: 'Fixture', intro: [] }

const show = (track: Track, at: string, node: ReactNode) =>
  render(
    <MemoryRouter initialEntries={[at]}>
      <TrackContext.Provider value={track}>{node}</TrackContext.Provider>
    </MemoryRouter>,
  )

describe('with no full lessons', () => {
  const track = makeTrack(config, entries)
  it('hides the switch, Go deeper and Simpler version', () => {
    const { container } = show(track, '/snowman/a', <><TrackSwitch /><TrackPage entry={entries[0]} /><SimplerVersion path="/course/01-x" /></>)
    expect(screen.queryByRole('navigation', { name: 'Lesson list' })).toBeNull()
    expect(container.querySelector('.crosslinks')).toBeNull()
  })
})

describe('with full lessons', () => {
  const track = makeTrack(config, entries, full)
  it('shows "Go deeper" only for lessons that exist', () => {
    show(track, '/snowman/a', <TrackPage entry={entries[0]} />)
    const box = screen.getByRole('complementary', { name: 'Go deeper' })
    expect([...box.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/course/01-x'])
  })
  it('shows "Simpler version" for written lessons that name the page, not stubs', () => {
    show(track, '/course/01-x', <SimplerVersion path="/course/01-x" />)
    expect(screen.getAllByRole('link').map((a) => a.textContent)).toEqual(['Ms. Snowman 01: A?'])
  })
  it('switches between a lesson and its counterpart', () => {
    show(track, '/snowman/a', <TrackSwitch />)
    expect(screen.getByRole('link', { name: 'Full' }).getAttribute('href')).toBe('/course/01-x')
    cleanup()
    show(track, '/course/01-x', <TrackSwitch />)
    expect(screen.getByRole('link', { name: 'Ms. Snowman' }).getAttribute('href')).toBe('/snowman/a')
    expect(screen.getByRole('link', { name: 'Full' }).getAttribute('aria-current')).toBe('true')
  })
})

describe('lesson pages', () => {
  const track = makeTrack(config, entries)
  it('marks a stub as coming soon, with no "Mark as done"', () => {
    show(track, '/snowman/b', <TrackPage entry={entries[1]} />)
    expect(screen.getByText('idea B')).toBeDefined()
    expect(screen.getByText('Coming soon')).toBeDefined()
    expect(screen.queryByRole('button', { name: /done/i })).toBeNull()
  })
  it('lets a written lesson be marked as done', () => {
    show(track, '/snowman/a', <TrackPage entry={entries[0]} />)
    fireEvent.click(screen.getByRole('button', { name: 'Mark as done' }))
    expect(screen.getByRole('button', { name: /Marked as done/ })).toBeDefined()
  })
  it('keeps the peek fold closed, names the break note and defines shared words', () => {
    const { container } = show(track, '/snowman/a', <><Analogy breaks={<p>it breaks</p>}>like a fence</Analogy><NewWord id="score" /><Peek>x</Peek></>)
    expect(container.querySelector('details.peek')!.hasAttribute('open')).toBe(false)
    expect(container.querySelector('h3')!.textContent).toBe('Where the analogy breaks')
    expect(container.querySelector('.new-word')!.textContent).toContain('not a reliable percentage chance')
  })
})
