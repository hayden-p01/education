import { describe, expect, it } from 'vitest'
import html from '../../index.html?raw'
import layout from './Layout.tsx?raw'
import theme from './theme.ts?raw'
import { config } from '../content/snowman/config'

// Repo contract (README "Prefixed storage"): every localStorage key starts with the course slug.
const SLUG = 'ml-dl'
const files: Record<string, string> = { 'index.html': html, 'Layout.tsx': layout, 'theme.ts': theme }

describe('storage keys', () => {
  for (const [name, text] of Object.entries(files)) {
    it(`${name} uses only ${SLUG}-* keys`, () => {
      const keys = [...text.matchAll(/(?:KEY\s*=|getItem\(|setItem\()\s*['"]([^'"]+)['"]/g)].map((m) => m[1])
      expect(keys.length, name).toBeGreaterThan(0)
      for (const k of keys) expect(k.startsWith(SLUG + '-'), `${name}: ${k}`).toBe(true)
    })
  }
  it('keeps track progress apart from the full course store', () => {
    expect(config.progressKey).toBe('ml-dl-snowman-progress-v1')
  })
})
