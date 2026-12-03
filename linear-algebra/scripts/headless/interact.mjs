// Interaction checks for notebook cells on one page (light theme, 1400px).
// usage: node interact.mjs <baseUrl> <outDir> <config.json>
// config: { route, later: [nb, step, [earlierStepIds]], bugs: [[nb, step, errorType]], follows: [{ nb, step, find, replace, widget }] }
//   widget: CSS selector of the element whose textContent (or svg markup) must change after the edited cell runs.
import { readFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { launch, screenshot, sleep } from './cdp.mjs'

const [base, out, cfgFile] = process.argv.slice(2)
const cfg = JSON.parse(readFileSync(cfgFile, 'utf8'))
mkdirSync(out, { recursive: true })
const b = await launch(out, 9334)
const errors = []
b.on((m) => {
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console: ' + m.params.args.map((a) => a.value ?? a.description).join(' '))
  if (m.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text))
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push('log: ' + m.params.entry.text)
})
await b.send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 1000, deviceScaleFactor: 1, mobile: false })
await b.send('Page.navigate', { url: base + cfg.route })
for (let i = 0; i < 60; i++) { await sleep(150); if (await b.evaluate(`document.querySelectorAll('.py-step').length > 0`)) break }
await sleep(800)

const sel = (nb, step) => `#py-${nb}-${step}`
const q = JSON.stringify
const state = (nb, step) => b.evaluate(`(() => { const s = document.querySelector(${q(sel(nb, step))}); if (!s) return null;
  return { btn: s.querySelector('.py-btn.primary')?.textContent, out: s.querySelector('.py-stdout')?.textContent ?? '', err: s.querySelector('.py-errtitle')?.textContent ?? '', drawn: s.querySelectorAll('.py-shown svg, .py-shown canvas, .py-shown table, .py-shown img').length } })()`)
const click = (nb, step, label) => b.evaluate(`(() => { const s = document.querySelector(${q(sel(nb, step))}); s.scrollIntoView({ block: 'center' }); const btn = [...s.querySelectorAll('button.py-btn')].find((x) => ${label ? `x.textContent.trim() === ${q(label)}` : `x.classList.contains('primary')`}); if (!btn) return false; btn.click(); return true })()`)
async function run(nb, step) {
  if (!(await click(nb, step))) throw new Error(`no run button ${nb}/${step}`)
  for (let i = 0; i < 600; i++) {
    await sleep(250)
    const s = await state(nb, step)
    if (s && s.btn !== 'Running…' && (s.out || s.err)) return s
  }
  throw new Error(`timeout ${nb}/${step}`)
}
let fail = 0
const report = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`) }

// 1. Run a later step first: earlier steps must run as dependencies.
if (cfg.later) {
  const [nb, step, earlier] = cfg.later
  const s = await run(nb, step)
  report(!s.err && s.out.length > 0, `later step ${nb}/${step} runs (drawn ${s.drawn}): ${s.err || s.out.split('\n')[0]}`)
  for (const e of earlier) { const t = await state(nb, e); report(t?.btn === 'Run again', `  dependency ${nb}/${e} ran first (button "${t?.btn}")`) }
  await screenshot(b, join(out, 'later-step.png'))
}
// 2. Every bug cell raises, and its fix runs clean.
for (const [nb, step, type] of cfg.bugs ?? []) {
  const s = await run(nb, step)
  report(s.err.startsWith(type), `bug ${nb}/${step} raises ${type}: "${s.err.slice(0, 90)}"`)
  report(await click(nb, step, 'Show the fix'), `  "Show the fix" loads the fix`)
  await sleep(200)
  const f = await run(nb, step)
  report(!f.err && f.out.length > 0, `  fix runs clean: ${f.err || f.out.split('\n')[0]}`)
}
// 3. Linked widgets follow an edited cell.
for (const f of cfg.follows ?? []) {
  const before = await b.evaluate(`document.querySelector(${q(f.widget)})?.innerHTML ?? null`)
  await run(f.nb, f.step)
  const afterRun = await b.evaluate(`document.querySelector(${q(f.widget)})?.innerHTML ?? null`)
  await click(f.nb, f.step, 'Edit'); await sleep(200)
  const edited = await b.evaluate(`(() => { const t = document.querySelector(${q(sel(f.nb, f.step) + ' textarea')}); if (!t) return 'no textarea'; const v = t.value; if (!v.includes(${q(f.find)})) return 'find text missing';
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, v.replace(${q(f.find)}, ${q(f.replace)})); t.dispatchEvent(new Event('input', { bubbles: true })); return 'ok' })()`)
  report(edited === 'ok', `follow ${f.nb}/${f.step}: edit "${f.find}" -> "${f.replace}" (${edited})`)
  await click(f.nb, f.step, 'Done'); await sleep(200)
  const s = await run(f.nb, f.step)
  await sleep(400)
  const after = await b.evaluate(`document.querySelector(${q(f.widget)})?.innerHTML ?? null`)
  report(before !== null && after !== null && after !== afterRun && !s.err, `  widget ${f.widget} changed after the edited run (first run changed it: ${before !== afterRun})`)
  await b.evaluate(`document.querySelector(${q(f.widget)})?.scrollIntoView({ block: 'center' })`); await sleep(300)
  const r = await b.send('Page.captureScreenshot', { format: 'png' })
  const { writeFileSync } = await import('node:fs')
  writeFileSync(join(out, `follow-${f.nb}-${f.step}.png`), Buffer.from(r.data, 'base64'))
}
report(errors.length === 0, `console errors: ${errors.length}${errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''}`)
b.close()
console.log(fail ? `${fail} failures` : 'all interaction checks pass')
process.exit(fail ? 1 : 0)
