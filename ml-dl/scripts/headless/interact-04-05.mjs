// Drives both plays of lessons 04 and 05 with a real mouse, finger and keyboard, in both themes at 1400px and 400px,
// and saves a screenshot of each mid-interaction state.
// usage: node interact-04-05.mjs <baseUrl> <outDir> [04|05 [port]]
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, sleep } from './cdp.mjs'

const [url, out, only, port] = process.argv.slice(2)
const base = url?.replace(/\/?$/, '/')
if (!base || !out || ![undefined, '04', '05'].includes(only)) {
  console.error(`usage: node interact-04-05.mjs <baseUrl> <outDir> [04|05 [port]] (got lesson "${only}")`)
  process.exit(2)
}
mkdirSync(out, { recursive: true })
const b = await launch(out, Number(port ?? 9342))
let errors = []
b.on((m) => {
  if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'assert' || m.params.type === 'warning')) errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '))
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text)
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text)
})

let failed = 0
const check = (ok, what) => { if (!ok) failed++; console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}`) }

async function shot(selector, name) {
  const r = await b.evaluate(`(() => { const r = document.querySelector('${selector}').getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height } })()`)
  const png = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...r, x: r.x - 6, width: r.width + 12, scale: 1 } })
  writeFileSync(join(out, name + '.png'), Buffer.from(png.data, 'base64'))
}
async function drag(from, to, touch) {
  const at = (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]
  if (touch) await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from[0], y: from[1] }] })
  else await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: from[0], y: from[1], button: 'left', clickCount: 1 })
  for (let i = 1; i <= 8; i++) {
    const [x, y] = at(i / 8)
    if (touch) await b.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] })
    else await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 })
    await sleep(20)
  }
  if (touch) await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  else await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: to[0], y: to[1], button: 'left', clickCount: 1 })
  await sleep(120)
}
const key = async (k, times) => {
  for (let i = 0; i < times; i++) {
    await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k })
    await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k })
  }
  await sleep(80)
}
let touch = false
const center = (expr) => b.evaluate(`(() => { const e = ${expr}; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height, r.left, r.top] })()`)
async function tap(x, y) {
  if (touch) {
    await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } else {
    await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 })
    await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 })
  }
  await sleep(150)
}
const press = async (expr) => { const [x, y] = await center(expr); await tap(x, y) }
const button = (text) => `[...document.querySelectorAll('button')].find((e) => e.textContent.trim().startsWith(${JSON.stringify(text)}))`
const labeled = (label) => `document.querySelector('[aria-label=${JSON.stringify(label)}]')`
const click = (text) => press(button(text))
const text = (selector) => b.evaluate(`document.querySelector('${selector}').textContent`)
const count = (selector) => b.evaluate(`document.querySelectorAll('${selector}').length`)
async function open(path) {
  await b.send('Page.navigate', { url: base + path })
  for (let i = 0; i < 80; i++) { await sleep(100); if (await b.evaluate(`!!document.querySelector('.tell')`)) break }
  await sleep(500)
}
const num = async (selector) => Number((await text(selector)).match(/-?[\d.]+/)[0])
/** Sets a range input the way a finger or mouse would: press on the track at `at` of its width. */
async function track(label, at) {
  const [, y, w, , left] = await center(labeled(label))
  await tap(left + w * at, y)
}

async function lesson04(tag) {
  await open('snowman/04-getting-better')
  await shot('#turn-the-dials', `04a_dials_start_${tag}`)
  await click('It stays still')
  const before = [await num('[data-testid=wrongness]'), await num('#turn-the-dials [data-testid=mistakes]')]
  await b.evaluate(`${labeled('Position of the line')}.focus()`)
  await key('ArrowLeft', 3)
  const after = [await num('[data-testid=wrongness]'), await num('#turn-the-dials [data-testid=mistakes]')]
  check(before[0] !== after[0] && before[1] === after[1], `keyboard turn: wrongness ${before[0]} -> ${after[0]}, wrong stays ${before[1]} -> ${after[1]}`)
  check((await text('#turn-the-dials .l04-note')).includes('Caught it'), 'the page says the bar moved while the count did not')
  await shot('#turn-the-dials', `04b_dials_caught_${tag}`)
  const [, y, w, , left] = await center(labeled('Tilt of the line'))
  await drag([left + w * 0.33, y], [left + w * 0.8, y], touch)
  check((await num('[data-testid=wrongness]')) !== after[0], 'dragging the tilt changes the wrongness')
  await shot('#turn-the-dials', `04c_dials_tilted_${tag}`)

  const state = async () => [await num('[data-testid=nudges]'), await num('#nudge-the-dials [data-testid=wrongness]'), await num('#nudge-the-dials [data-testid=mistakes]')]
  await shot('#nudge-the-dials', `04d_nudge_start_${tag}`)
  const s0 = await state()
  await click('Nudge once')
  const s1 = await state()
  check(s1[0] === 1 && s1[1] < s0[1], `one nudge: wrongness ${s0[1]} -> ${s1[1]}`)
  await click('Keep nudging')
  await sleep(1200)
  await shot('#nudge-the-dials', `04e_nudge_running_${tag}`)
  await center(`document.querySelector('#nudge-the-dials .l04-history')`)
  await sleep(9000)
  const s2 = await state()
  check(s2[0] >= 60 && s2[2] <= 3, `keep nudging stops by itself: ${s2[0]} nudges, wrongness ${s2[1]}, ${s2[2]} wrong`)
  await shot('#nudge-the-dials', `04f_nudge_done_${tag}`)
  await press(`[...document.querySelectorAll('#nudge-the-dials button')].find((e) => e.textContent === 'Start over')`)
  check((await state())[0] === 0, 'start over clears the nudges')
  await track('Step size', 0.98)
  await click('Nudge once')
  const huge = await state()
  check(huge[1] > s0[1], `a huge step overshoots: wrongness ${s0[1]} -> ${huge[1]}`)
  for (let i = 0; i < 8; i++) await click('Nudge once')
  await shot('#nudge-the-dials', `04g_nudge_huge_${tag}`)
}

async function lesson05(tag) {
  await open('snowman/05-learned-or-memorized')
  const practice = () => text('#full-marks [data-score=practice]')
  const hidden = () => text('#full-marks [data-score=hidden]')
  await shot('#full-marks', `05a_full_start_${tag}`)
  for (let i = 0; i < 5; i++) await press(labeled('Follow more closely'))
  check((await practice()).startsWith('34 of 34'), `closest setting: practice ${await practice()}`)
  await shot('#full-marks', `05b_full_marks_${tag}`)
  await click('About half')
  const low = await hidden()
  check(low.startsWith('9 of 19'), `hidden fruit at the closest setting: ${low}`)
  await shot('#full-marks', `05c_revealed_${tag}`)
  await press(labeled('Follow less closely'))
  await press(labeled('Follow less closely'))
  check((await hidden()).startsWith('18 of 19'), `a looser setting: practice ${await practice()}, hidden ${await hidden()}`)
  await shot('#full-marks', `05d_looser_${tag}`)
  await b.evaluate(`document.querySelector('#l05-follow').focus()`)
  for (let i = 0; i < 3; i++) { await key('ArrowLeft', 1) }
  await shot('#full-marks', `05e_loosest_${tag}`)
  check((await count('.l05-fair')) === 1, `loosest: practice ${await practice()}, hidden ${await hidden()}, and the fairness catch shows`)

  await shot('#green-crate', `05f_crate_start_${tag}`)
  await click('Test it on hidden yellow')
  await shot('#green-crate', `05g_crate_arrives_${tag}`)
  await click('Hardly any')
  check((await text('#green-crate [data-score=green]')).startsWith('0 of 8'), 'green bananas: none right')
  await shot('#green-crate', `05h_crate_failed_${tag}`)
}

for (const theme of ['light', 'dark']) {
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.clear(); localStorage.setItem('ml-dl-theme', '${theme}') } catch {}` })
  for (const width of [1400, 400]) {
    touch = width === 400
    const tag = `${theme}_${width}`
    console.log(tag, touch ? '(finger)' : '(mouse)')
    errors = []
    await b.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: touch })
    await b.send('Emulation.setTouchEmulationEnabled', { enabled: touch })
    for (const [name, run] of [['04', lesson04], ['05', lesson05]].filter(([n]) => !only || n === only)) {
      await run(tag)
      const small = await b.evaluate(`[...document.querySelectorAll('.prose .widget button, .prose .widget input, .prose .widget [role=slider]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5) }).map((e) => (e.getAttribute('aria-label') ?? e.textContent) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height))`)
      check(small.length === 0, `lesson ${name}: every control is at least 44px ${small.slice(0, 4).join(' | ')}`)
      await b.evaluate(`document.querySelectorAll('.prose details').forEach((d) => (d.open = true))`)
      await sleep(200)
      await shot('details.peek', `${name}z_peek_${tag}`)
      const over = await b.evaluate('document.documentElement.scrollWidth - innerWidth')
      check(over <= 0, `lesson ${name}: no horizontal overflow with everything open (${over}px)`)
    }
    check(errors.length === 0, `no console errors or warnings ${errors.slice(0, 3).join(' | ')}`)
  }
}

await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
console.log('reduced motion')
if (only !== '05') {
  await open('snowman/04-getting-better')
  await click('Nudge 10 times')
  const at = await num('[data-testid=nudges]')
  await sleep(600)
  check(at === 10 && (await num('[data-testid=nudges]')) === 10, `lesson 04: jumps 10 nudges with no animation loop (${at})`)
}
if (only !== '04') {
  await open('snowman/05-learned-or-memorized')
  await press(labeled('Follow more closely'))
  check((await b.evaluate(`document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getComputedTiming().duration > 1).length`)) === 0, 'lesson 05: no running animation')
}

b.close()
console.log(failed ? `${failed} checks failed` : 'all checks passed')
process.exit(failed ? 1 : 0)
