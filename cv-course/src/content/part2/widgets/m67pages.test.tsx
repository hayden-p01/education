import { render, waitFor } from '@testing-library/react'
import { Suspense } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import { entries } from '../index'
// Figures per module, summed over its parts (06.1 + 06.2, 07.1 + 07.2): each module keeps more than two.
const figs: Record<string, number> = {}
for (const e of entries.filter((x) => /\/course\/0[67]-/.test(x.path))) {
  it(e.path, async () => {
    const Page = e.Component
    const { container } = render(<MemoryRouter><Suspense fallback={null}><Page /></Suspense></MemoryRouter>)
    await waitFor(() => expect(container.querySelectorAll('h3').length).toBeGreaterThan(0), { timeout: 30000 })
    expect(container.querySelectorAll('.katex-error')).toHaveLength(0)
    expect([...container.querySelectorAll('h3')].map((h) => h.id)).toEqual(e.headings.map((h) => h.id))
    const mod = e.path.slice(8, 10)
    figs[mod] = (figs[mod] ?? 0) + container.querySelectorAll('svg[data-fig], figure svg').length
  }, 60000)
}
it('keeps more than two figures in each of modules 06 and 07', () => {
  expect(figs['06']).toBeGreaterThan(2)
  expect(figs['07']).toBeGreaterThan(2)
})

import { fireEvent, screen } from '@testing-library/react'
import M06 from '../pages/M06_1SegmentationModels'
import M07 from '../pages/M07_1MotionAndTracking'

it('sandbox responds to the keyboard and the labels select', async () => {
  const { container } = render(<MemoryRouter><M06 /></MemoryRouter>)
  const sv = container.querySelector('svg.grid-svg') as SVGSVGElement
  await waitFor(() => expect(container.querySelector('.readout')!.innerHTML).toContain('IoU'))
  const before = container.querySelectorAll('svg.grid-svg circle').length
  fireEvent.keyDown(sv, { key: 'Enter' })
  await waitFor(() => expect(container.querySelectorAll('svg.grid-svg circle').length).toBe(before + 1))
  fireEvent.click(screen.getAllByText('− Negative point')[0])
  fireEvent.keyDown(sv, { key: 'ArrowRight' })
  fireEvent.keyDown(sv, { key: 'Enter' })
  await waitFor(() => expect(container.querySelector('.readout')!.innerHTML).toContain('negative'))
}, 60000)

it('tracker steps and the second pass changes the counts', async () => {
  const { container } = render(<MemoryRouter><M07 /></MemoryRouter>)
  const fig = container.querySelector('#tracker-stepper') as HTMLElement
  const ro = () => fig.querySelector('.readout')!.innerHTML
  await waitFor(() => expect(ro()).toContain('Frame 0'))
  const next = [...fig.querySelectorAll('button')].find((b) => b.textContent?.includes('Step'))!
  for (let i = 0; i < 19; i++) fireEvent.click(next)
  await waitFor(() => expect(ro()).toContain('Frame 19'))
  expect(ro()).toContain('ID switches <b class="bad">1</b>')
  fireEvent.click(fig.querySelector('input[type=checkbox]') as HTMLInputElement)
  await waitFor(() => expect(ro()).toContain('ByteTrack (two passes)'))
  await waitFor(() => expect(ro()).toContain('ID switches <b class="good">0</b>'))
}, 60000)
