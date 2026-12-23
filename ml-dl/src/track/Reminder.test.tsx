import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { TrackContext } from './context'
import { Reminder } from './Reminder'
import { sentenceCount } from './sentenceCount'
import { makeTrack } from './trackRegistry'
import type { Reminder as ReminderData, TrackEntry } from './types'

afterEach(cleanup)

// Fixtures: no machine learning lesson uses a cross-app reminder, so the CV and LLM shapes are exercised here.
const entry: TrackEntry = { path: '/snowman/01-first', number: '01', title: 'First?', idea: 'i', headings: [], deeper: [], Component: () => null }
const stub: TrackEntry = { ...entry, path: '/snowman/02-second', number: '02', Component: undefined }
const track = makeTrack({ progressKey: 'fixture-progress', courseName: 'Fixture', intro: [] }, [entry, stub])
const show = (reminder: ReminderData, published?: boolean) =>
  render(
    <MemoryRouter>
      <TrackContext.Provider value={track}>
        <Reminder reminder={reminder} published={published} />
      </TrackContext.Provider>
    </MemoryRouter>,
  )

const ml: ReminderData = {
  text: 'A model learns from examples. Training turns its dials a little at a time.',
  ml: ['/snowman/01-learning-from-examples', '/snowman/04-getting-better'],
}

describe('Reminder', () => {
  it('links to each ML lesson with plain cross-app links once ML is published', () => {
    show(ml, true)
    expect(screen.getByText(ml.text)).toBeDefined()
    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(ml.ml!.map((p) => `${import.meta.env.BASE_URL}../ml-dl${p}`))
    expect(screen.getAllByRole('link')[0].textContent).toBe('ML lesson 01: How can a computer learn something nobody wrote down?')
  })
  it('shows the text without links while ML is unpublished', () => {
    show(ml, false)
    expect(screen.getByText(ml.text)).toBeDefined()
    expect(screen.queryAllByRole('link')).toHaveLength(0)
  })
  it('links to earlier lessons of the same track', () => {
    show({ text: 'Earlier.', here: [entry.path] })
    expect(screen.getByRole('link').getAttribute('href')).toBe(entry.path)
  })
  it('does not link to a lesson that is still a stub', () => {
    show({ text: 'Earlier.', here: [stub.path] })
    expect(screen.queryAllByRole('link')).toHaveLength(0)
  })
  it('rejects a third sentence', () => {
    expect(sentenceCount('One. Two? Three!')).toBe(3)
    expect(sentenceCount('A score of 0.9 is not a chance. “It is a lean.”')).toBe(2)
    expect(() => show({ text: 'One. Two. Three.', here: [] })).toThrow(/two sentences/)
  })
})
