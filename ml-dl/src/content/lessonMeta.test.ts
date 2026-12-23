import { describe, expect, it } from 'vitest'
import { lessonMeta } from '../../scripts/lessonMeta.mjs'

describe('lesson meta for the home page', () => {
  it('leaves Ms. Snowman lessons out: no full lessons yet', () => {
    expect(lessonMeta()).toEqual({ lessons: 0, upgraded: 0, upgradedRoutes: [] })
  })
})
