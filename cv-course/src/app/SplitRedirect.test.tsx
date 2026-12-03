import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { SPLIT_ROUTES } from '../content/redirects'
import { findEntry } from '../content/registry'
import { SplitRedirect } from './SplitRedirect'
import { splitTarget } from './splitTarget'

function Where() {
  const { pathname, hash } = useLocation()
  return <p data-testid="where">{pathname + hash}</p>
}

function land(url: string): string {
  const { getByTestId, unmount } = render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        {SPLIT_ROUTES.map((r) => (
          <Route key={r.from} path={r.from} element={<SplitRedirect parts={r.parts} />} />
        ))}
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  )
  const where = getByTestId('where').textContent ?? ''
  unmount()
  return where
}

describe('old routes of split lessons', () => {
  it('redirect to part 1 without a hash', () => {
    expect(land('/course/02-classical-vision')).toBe('/course/02-1-filters-and-edges')
    expect(land('/course/10e-embodied-vision')).toBe('/course/10e-1-closed-loop-and-behavior-cloning')
  })
  it('send a deep link to the part that now holds the heading', () => {
    expect(land('/course/02-classical-vision#ransac')).toBe('/course/02-2-features-and-homography#ransac')
    expect(land('/course/01-image-formation#intrinsics-k')).toBe('/course/01-1-the-camera-model#intrinsics-k')
    expect(land('/course/08-depth-and-3d#neural-radiance-fields')).toBe('/course/08-2-neural-3d#neural-radiance-fields')
  })
  it('fall back to part 1 for an unknown heading', () => {
    expect(land('/course/05-detection-counting#no-such-heading')).toBe('/course/05-1-how-detectors-work#no-such-heading')
  })
  it('keep every heading of an old page reachable: each old heading id lives in exactly one part', () => {
    for (const r of SPLIT_ROUTES) {
      const ids = r.parts.flatMap((p) => findEntry(p)!.headings.map((h) => h.id))
      expect(new Set(ids).size, r.from).toBe(ids.length)
      for (const p of r.parts) for (const h of findEntry(p)!.headings) expect(splitTarget(r.parts, `#${h.id}`)).toBe(p)
    }
  })
  it('number the parts of a split as NN.1, NN.2 in the same group and track', () => {
    for (const r of SPLIT_ROUTES) {
      const parts = r.parts.map((p) => findEntry(p)!)
      const base = parts[0].number!.split('.')[0]
      parts.forEach((e, i) => {
        expect(e.number, e.path).toBe(`${base}.${i + 1}`)
        expect(e.track, e.path).toBe(parts[0].track)
        if (i > 0) expect(e.prereqs ?? [], `${e.path} builds on the part before it`).toContain(parts[i - 1].path)
      })
    }
  })
})
