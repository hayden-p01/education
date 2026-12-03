import { describe, expect, it } from 'vitest'
import html from '../../index.html?raw'
import layout from './Layout.tsx?raw'
import progress from './progress.ts?raw'
import theme from './theme.ts?raw'
import advanced from './advancedMode.ts?raw'
import skim from './skimMode.ts?raw'

// Repo contract (README "Prefixed storage"): every localStorage key starts with the course slug.
const SLUG = 'linear-algebra'
const files: Record<string, string> = { 'index.html': html, 'Layout.tsx': layout, 'progress.ts': progress, 'theme.ts': theme, 'advancedMode.ts': advanced, 'skimMode.ts': skim }

describe('storage keys', () => {
  for (const [name, text] of Object.entries(files)) {
    it(`${name} uses only ${SLUG}-* keys`, () => {
      const keys = [...text.matchAll(/(?:KEY\s*=|getItem\(|setItem\()\s*['"]([^'"]+)['"]/g)].map((m) => m[1])
      expect(keys.length, name).toBeGreaterThan(0)
      for (const k of keys) expect(k.startsWith(SLUG + '-'), `${name}: ${k}`).toBe(true)
    })
  }
})
