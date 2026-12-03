import { describe, expect, it } from 'vitest'
import { AREAS } from './areas'
import { allEntries, entriesByGroup, findEntry, isAdvanced, neighbours, usedIn, visibleEntries } from './registry'

describe('registry', () => {
  it('has 49 entries with unique paths', () => {
    expect(allEntries).toHaveLength(49)
    expect(new Set(allEntries.map((e) => e.path)).size).toBe(allEntries.length)
  })
  it('puts every path under its group base', () => {
    for (const e of allEntries) expect(e.path.startsWith(AREAS[e.group].base + '/')).toBe(true)
  })
  it('gives every course entry a part', () => {
    for (const e of allEntries.filter((x) => x.group === 'course')) expect([1, 2, 3]).toContain(e.part)
  })
  it('resolves every prerequisite to an existing entry', () => {
    for (const e of allEntries) for (const p of e.prereqs ?? []) expect(findEntry(p), `${e.path} -> ${p}`).toBeDefined()
  })
  it('points course prerequisites only at earlier course modules', () => {
    for (const e of allEntries.filter((x) => x.group === 'course'))
      for (const p of e.prereqs ?? []) {
        const t = findEntry(p)
        expect(t?.group, `${e.path} -> ${p}`).toBe('course')
        expect(t!.order, `${e.path} -> ${p}`).toBeLessThan(e.order)
      }
  })
  it('gives every page a reading time computed from its source (limits are checked in scripts/readingTime.test.ts)', () => {
    for (const e of allEntries) expect(e.minutes, e.path).toBeGreaterThan(0)
  })
  it('keeps heading ids unique within a page', () => {
    for (const e of allEntries) {
      const ids = e.headings.map((h) => h.id)
      expect(new Set(ids).size, e.path).toBe(ids.length)
    }
  })
  it('has no core page left in outline status', () => {
    for (const e of allEntries.filter((x) => !isAdvanced(x))) expect(e.status, e.path).toBeUndefined()
  })
  it('derives Used in from deep-dive prerequisites', () => {
    expect(usedIn('/course/05-1-how-detectors-work', false).map((e) => e.path)).toContain('/deep/shelf/02-dense-detection')
    expect(usedIn('/course/05-1-how-detectors-work', false).every((e) => e.group !== 'course')).toBe(true)
  })
})

// Core lessons in reading order: modules 01 to 08 are split into parts (02.1, 02.2), see redirects.ts.
const CORE_COURSE = [
  '/course/00-the-map',
  '/course/01-1-the-camera-model',
  '/course/01-2-calibration-and-back-projection',
  '/course/02-1-filters-and-edges',
  '/course/02-2-features-and-homography',
  '/course/03-1-two-view-geometry',
  '/course/03-2-stereo-sfm-and-slam',
  '/course/04-1-convolutional-networks',
  '/course/04-2-transformers-and-pretraining',
  '/course/05-1-how-detectors-work',
  '/course/05-2-measuring-and-counting',
  '/course/06-1-segmentation-models',
  '/course/06-2-segment-anything',
  '/course/07-1-motion-and-tracking',
  '/course/07-2-pose-and-action',
  '/course/08-1-depth-and-point-clouds',
  '/course/08-2-neural-3d',
  '/course/09-vision-language-models',
  '/course/10-generative-world-models',
  '/course/11-shipping-vision',
]
// With the advanced track on, each advanced lesson follows the part it builds on.
const FULL_COURSE = [
  '/course/00-the-map',
  '/course/01-1-the-camera-model',
  '/course/01-2-calibration-and-back-projection',
  '/course/02-1-filters-and-edges',
  '/course/02a-1-fourier-and-aliasing',
  '/course/02a-2-pyramids-and-resizing',
  '/course/02-2-features-and-homography',
  '/course/03-1-two-view-geometry',
  '/course/03-2-stereo-sfm-and-slam',
  '/course/04-1-convolutional-networks',
  '/course/04a-symmetry-and-equivariance',
  '/course/04-2-transformers-and-pretraining',
  '/course/04b-representation-learning',
  '/course/05-1-how-detectors-work',
  '/course/05-2-measuring-and-counting',
  '/course/06-1-segmentation-models',
  '/course/06-2-segment-anything',
  '/course/07-1-motion-and-tracking',
  '/course/07a-optical-flow',
  '/course/07b-tracking-and-3d-from-motion',
  '/course/07-2-pose-and-action',
  '/course/08-1-depth-and-point-clouds',
  '/course/08-2-neural-3d',
  '/course/08a-differentiable-rendering',
  '/course/09-vision-language-models',
  '/course/10-generative-world-models',
  '/course/10a-diffusion-and-flow-matching',
  '/course/10b-diffusion-at-scale',
  '/course/10c-sequence-generation',
  '/course/10d-3d-from-generative-priors',
  '/course/10e-1-closed-loop-and-behavior-cloning',
  '/course/10e-2-generative-policies',
  '/course/11-shipping-vision',
]
const tail = allEntries.filter((e) => e.group !== 'course').map((e) => e.path)

/** Follow next links from the first page and return the path sequence. */
function walk(advanced: boolean): string[] {
  const seq: string[] = []
  let cur = visibleEntries(advanced)[0]
  while (cur) {
    seq.push(cur.path)
    cur = neighbours(cur.path, advanced).next!
  }
  return seq
}

describe('advanced track', () => {
  const adv = allEntries.filter(isAdvanced)
  it('has thirteen advanced lessons, all course entries and none left in outline status', () => {
    expect(adv).toHaveLength(13)
    for (const e of adv) {
      expect(e.group).toBe('course')
      expect(e.status).toBeUndefined()
    }
  })
  it('walks the core course then the case studies with advanced off', () => {
    expect(walk(false)).toEqual([...CORE_COURSE, ...tail])
  })
  it('interleaves advanced pages with advanced on, leaving the tail unchanged', () => {
    expect(walk(true)).toEqual([...FULL_COURSE, ...tail])
  })
  it('keeps prev/next symmetric in both modes', () => {
    for (const mode of [false, true])
      for (const e of visibleEntries(mode)) {
        const { prev, next } = neighbours(e.path, mode)
        if (next) expect(neighbours(next.path, mode).prev?.path).toBe(e.path)
        if (prev) expect(neighbours(prev.path, mode).next?.path).toBe(e.path)
      }
  })
  it('gives a directly visited advanced page its parent as prev and the next core module as next when off', () => {
    expect(neighbours('/course/02a-1-fourier-and-aliasing', false)).toMatchObject({ prev: { path: '/course/02-1-filters-and-edges' }, next: { path: '/course/02-2-features-and-homography' } })
    expect(neighbours('/course/10e-2-generative-policies', false).prev?.path).toBe('/course/10-generative-world-models')
    expect(neighbours('/course/10e-2-generative-policies', false).next?.path).toBe('/course/11-shipping-vision')
    expect(neighbours('/course/04b-representation-learning', false).prev?.path).toBe('/course/04-2-transformers-and-pretraining')
    expect(neighbours('/course/07b-tracking-and-3d-from-motion', false)).toMatchObject({ prev: { path: '/course/07-1-motion-and-tracking' }, next: { path: '/course/07-2-pose-and-action' } })
  })
  it('filters by mode', () => {
    expect(entriesByGroup('course').some(isAdvanced)).toBe(false)
    expect(entriesByGroup('course')).toHaveLength(20)
    expect(entriesByGroup('course', true)).toHaveLength(33)
    expect(visibleEntries(false)).toHaveLength(36)
    expect(visibleEntries(true)).toHaveLength(49)
    expect(visibleEntries(false, '/course/07b-tracking-and-3d-from-motion').map((e) => e.path)).toContain('/course/07b-tracking-and-3d-from-motion')
  })
  it('gives every advanced page a lower-order core parent module', () => {
    for (const e of adv) {
      const parent = findEntry(e.parent ?? '')
      expect(parent, e.path).toBeDefined()
      expect(parent!.group).toBe('course')
      expect(isAdvanced(parent!)).toBe(false)
      expect(parent!.order).toBeLessThan(e.order)
      expect(e.part).toBe(parent!.part)
    }
  })
  it('never lists an advanced page as a core prerequisite', () => {
    for (const e of allEntries.filter((x) => !isAdvanced(x)))
      for (const p of e.prereqs ?? []) expect(isAdvanced(findEntry(p)!), `${e.path} -> ${p}`).toBe(false)
  })
  it('points advanced prerequisites only at lower-order course pages', () => {
    for (const e of adv)
      for (const p of e.prereqs ?? []) {
        const t = findEntry(p)!
        expect(t.group).toBe('course')
        expect(t.order, `${e.path} -> ${p}`).toBeLessThan(e.order)
      }
  })
  it('lists linear algebra background topics for every advanced page and no core page', () => {
    for (const e of adv) expect(e.background?.length, e.path).toBeGreaterThan(0)
    for (const e of allEntries.filter((x) => !isAdvanced(x))) expect(e.background, e.path).toBeUndefined()
  })
  it('keeps Related links optional: earlier pages only, distinct from prereqs, never advanced from a core page', () => {
    for (const e of allEntries)
      for (const r of e.related ?? []) {
        const t = findEntry(r)
        expect(t, `${e.path} ~ ${r}`).toBeDefined()
        // a case-study chapter may relate to any course module, or to an earlier chapter of its own study
        if (t!.group === e.group) expect(t!.order, `${e.path} ~ ${r}`).toBeLessThan(e.order)
        else expect(t!.group, `${e.path} ~ ${r}`).toBe('course')
        expect(e.prereqs ?? []).not.toContain(r)
        if (!isAdvanced(e)) expect(isAdvanced(t!), `${e.path} ~ ${r}`).toBe(false)
      }
  })
  it('follows the agreed prerequisite plan', () => {
    const pre = (p: string) => findEntry(p)?.prereqs ?? []
    const rel = (p: string) => findEntry(p)?.related ?? []
    expect(pre('/course/10c-sequence-generation')).not.toContain('/course/07a-optical-flow')
    expect(rel('/course/10c-sequence-generation')).toContain('/course/07a-optical-flow')
    expect(pre('/course/10e-1-closed-loop-and-behavior-cloning')).toEqual(['/course/09-vision-language-models', '/course/10a-diffusion-and-flow-matching'])
    expect(pre('/course/10e-2-generative-policies')).toEqual(['/course/10e-1-closed-loop-and-behavior-cloning'])
    expect(rel('/course/10e-2-generative-policies')).toContain('/course/10d-3d-from-generative-priors')
    // each advanced lesson builds on the specific part it needs
    expect(pre('/course/04a-symmetry-and-equivariance')).toEqual(['/course/04-1-convolutional-networks'])
    expect(pre('/course/08a-differentiable-rendering')).toEqual(['/course/08-2-neural-3d'])
  })
  it('derives Used in from prereqs only, for both modes', () => {
    const paths = (p: string, mode: boolean) => usedIn(p, mode).map((e) => e.path)
    expect(paths('/course/07a-optical-flow', true)).toEqual(['/course/07b-tracking-and-3d-from-motion'])
    // an advanced page always shows its advanced dependants
    expect(paths('/course/10a-diffusion-and-flow-matching', false)).toEqual(expect.arrayContaining(['/course/10b-diffusion-at-scale', '/course/10e-1-closed-loop-and-behavior-cloning']))
    // Related links do not count as uses
    expect(paths('/course/02a-2-pyramids-and-resizing', true)).toEqual([])
    expect(paths('/course/02-1-filters-and-edges', false).some((p) => isAdvanced(findEntry(p)!))).toBe(false)
    expect(paths('/course/02-1-filters-and-edges', true)).toContain('/course/02a-1-fourier-and-aliasing')
  })
})
