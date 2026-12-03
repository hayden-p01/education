// Layout checks: every route x theme x width; console errors, horizontal overflow, clipped SVG text, KaTeX errors, screenshots.
// usage: node layout.mjs <baseUrl> <outDir> <route> [<route>...]
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { launch, screenshot, sleep } from './cdp.mjs'

const [base, out, ...routes] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const b = await launch(out, 9333)
let errors = []
b.on((m) => {
  if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'assert')) errors.push('console: ' + m.params.args.map((a) => a.value ?? a.description).join(' '))
  if (m.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text))
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url ?? ''))
})

const PROBE = `(() => {
  const W = window.innerWidth
  const scrollW = document.documentElement.scrollWidth
  const scrollable = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(s.overflowX) && p !== document.body && p !== document.documentElement) return true } return false }
  const wide = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > W + 1 && !scrollable(e) }).slice(0, 6).map((e) => e.tagName + '.' + String(e.className?.baseVal ?? e.className).slice(0, 40) + ' r=' + Math.round(e.getBoundingClientRect().right))
  const clipped = [...document.querySelectorAll('svg text')].filter((t) => { const r = t.getBoundingClientRect(); if (!r.width || !t.textContent.trim()) return false; const s = t.ownerSVGElement.getBoundingClientRect(); return r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1 }).map((t) => JSON.stringify(t.textContent.trim()) + ' in ' + (t.ownerSVGElement.getAttribute('aria-label') ?? '').slice(0, 50))
  return { scrollW, W, wide, clipped, katex: document.querySelectorAll('.katex-error').length, h3: document.querySelectorAll('h3').length, keyIdeas: document.querySelectorAll('[data-key-idea]').length, steps: document.querySelectorAll('.py-step').length, widgets: document.querySelectorAll('[data-widget]').length, theme: document.documentElement.getAttribute('data-theme') }
})()`

let fail = 0
for (const theme of ['light', 'dark']) {
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('linear-algebra-theme', '${theme}') } catch {}` })
  for (const width of [1400, 400]) {
    await b.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 500 })
    for (const route of routes) {
      errors = []
      await b.send('Page.navigate', { url: base + route })
      for (let i = 0; i < 60; i++) { await sleep(150); if (await b.evaluate(`document.readyState === 'complete' && document.querySelectorAll('h3').length > 0`)) break }
      await sleep(1200)
      // scroll through the page so any on-screen animation or lazy work runs
      const h = await b.evaluate('document.documentElement.scrollHeight')
      for (let y = 0; y < h; y += 800) { await b.evaluate(`window.scrollTo(0, ${y})`); await sleep(40) }
      await b.evaluate('window.scrollTo(0, 0)'); await sleep(300)
      const r = await b.evaluate(PROBE)
      const name = `${route.replace(/\W+/g, '_')}_${theme}_${width}`
      await screenshot(b, join(out, name + '.png'))
      const bad = errors.length || r.scrollW > r.W + 1 || r.wide.length || r.clipped.length || r.katex || r.theme !== theme
      if (bad) fail++
      console.log(`${bad ? 'FAIL' : 'ok  '} ${route} ${theme} ${width}: h3=${r.h3} keyIdeas=${r.keyIdeas} steps=${r.steps} widgets=${r.widgets} scrollW=${r.scrollW}/${r.W}`)
      if (errors.length) console.log('   errors:', errors.slice(0, 5))
      if (r.wide.length) console.log('   wide:', r.wide)
      if (r.clipped.length) console.log('   clipped:', r.clipped.slice(0, 10))
      if (r.katex) console.log('   katex errors:', r.katex)
    }
  }
}
b.close()
console.log(fail ? `${fail} failing views` : 'all views clean')
process.exit(fail ? 1 : 0)
