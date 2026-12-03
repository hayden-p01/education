// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const css = readFileSync('src/styles/tokens.css', 'utf8')

// Contrast contract (AGENTS.md): body text >= 7:1, muted >= 4.5:1, colour-coded symbols >= 4.5:1.
function theme(selector: RegExp): Record<string, string> {
  const out: Record<string, string> = {}
  for (const block of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selector.test(block[1].trim())) continue
    for (const m of block[2].matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) out[m[1]] = m[2]
  }
  return out
}
const themes = {
  dark: theme(/^:root,\s*:root\[data-theme="dark"\]$/),
  light: theme(/^:root\[data-theme="light"\]$/),
}

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const ratio = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe.each(Object.entries(themes))('%s theme contrast', (_name, t) => {
  const syms = ['--sym-a', '--sym-b', '--sym-c', '--sym-d', '--sym-e']
  it('defines every token as an explicit hex', () => {
    for (const k of ['--bg', '--surface', '--sunk', '--code-bg', '--fg', '--muted', '--hi-bg', ...syms]) expect(t[k], k).toBeDefined()
  })
  it('body text is at least 7:1 and muted text 4.5:1 on every surface', () => {
    for (const bg of ['--bg', '--surface', '--sunk']) {
      expect(ratio(t['--fg'], t[bg]), `--fg on ${bg}`).toBeGreaterThanOrEqual(7)
      expect(ratio(t['--muted'], t[bg]), `--muted on ${bg}`).toBeGreaterThanOrEqual(4.5)
    }
  })
  it('symbol colours are at least 4.5:1 on every surface and on the highlighter', () => {
    for (const s of syms) for (const bg of ['--bg', '--surface', '--sunk', '--code-bg', '--hi-bg']) expect(ratio(t[s], t[bg]), `${s} on ${bg}`).toBeGreaterThanOrEqual(4.5)
  })
  it('body text on the highlighter is at least 7:1', () => {
    expect(ratio(t['--fg'], t['--hi-bg'])).toBeGreaterThanOrEqual(7)
  })
})
