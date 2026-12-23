// Drives both plays of lessons 01 and 02 with a real mouse, finger and keyboard, in both themes at 1400px and 400px,
// and saves a screenshot of each mid-interaction state.
// usage: node interact-01-02.mjs <baseUrl> <outDir> [01|02 [port]]
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, sleep } from './cdp.mjs'

const [url, out, only, port] = process.argv.slice(2)
const base = url?.replace(/\/?$/, '/')
if (!base || !out || ![undefined, '01', '02'].includes(only)) {
  console.error(`usage: node interact-01-02.mjs <baseUrl> <outDir> [01|02 [port]] (got lesson "${only}")`)
  process.exit(2)
}
mkdirSync(out, { recursive: true })
const b = await launch(out, Number(port ?? 9338))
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
/** Drag a measuring bar's marker (starting at `from` of its width) to `to` of its width. */
async function slide(label, from, to) {
  const [, y, w, , left] = await center(labeled(label))
  await drag([left + w * from, y], [left + w * to, y], touch)
}

async function lesson01(tag) {
  await open('snowman/01-learning-from-examples')
  await shot('#write-the-rule', `01a_rule_start_${tag}`)
  const length = 'Banana if longer than, in cm'
  const yellow = 'Banana if yellower than, from 0 to 10'
  await b.evaluate(`${labeled(length)}.focus()`)
  await key('ArrowRight', 10) // 4 -> 9 cm
  const [, y, w, , left] = await center(labeled(yellow))
  await drag([left + 12, y], [left + w * 0.5, y], touch) // yellower than about 5
  await click('Send the parade through')
  await shot('#write-the-rule', `01b_rule_warmup_${tag}`)
  const warm = await text('[data-testid=l01-rule-score]')
  check(warm.startsWith('4 of 4'), `rule on the four easy fruit: ${warm}`)
  await press(button('Yes, send them') + ' ?? ' + button('Skip to all eight'))
  await shot('#write-the-rule', `01c_rule_all_${tag}`)
  await click('I give up')
  await shot('#write-the-rule', `01d_rule_why_${tag}`)
  check((await count('.l01-why')) === 1, 'giving up explains why no setting works')
  await shot('#sort-only', `01e_sort_start_${tag}`)
  for (const [i, kind] of [[1, 'apple'], [2, 'banana']]) await press(labeled(`Fruit ${i}: put in the ${kind} crate`))
  await shot('#sort-only', `01f_sort_two_${tag}`)
  for (const [i, kind] of [[3, 'apple'], [4, 'banana']]) await press(labeled(`Fruit ${i}: put in the ${kind} crate`))
  await sleep(600)
  await shot('#sort-only', `01g_sort_right_${tag}`)
  check((await text('[data-testid=l01-sort-score]')).startsWith('12 of 12'), 'sorted correctly: 12 of 12')
  await press(labeled('Fruit 3: put in the banana crate'))
  await sleep(600)
  await shot('#sort-only', `01h_sort_mistake_${tag}`)
  const bad = await text('[data-testid=l01-sort-score]')
  check(bad.startsWith('9 of 12'), `one wrong crate: ${bad}`)
}

async function lesson02(tag) {
  await open('snowman/02-things-as-numbers')
  await shot('#measure-fruit', `02a_measure_start_${tag}`)
  const ruler = 'Ruler marker: length of the fruit'
  const strip = 'Color strip marker: yellowness of the fruit'
  // fruit 1 by finger or mouse
  await slide(ruler, 2 / 24, 8.5 / 24)
  await slide(strip, 0.5, 0.16)
  await click('Done measuring')
  const guessing = await count('#measure-fruit .handle')
  check(guessing === 1, 'measuring by dragging is accepted')
  if (guessing) {
    const [, , w, h, left, top] = await center(`document.querySelector('#measure-fruit svg.fruit-chart, #measure-fruit .plot-wrap svg')`)
    await tap(left + w * 0.3, top + h * 0.7)
    await shot('#measure-fruit', `02b_measure_guess_${tag}`)
    await click('Drop it')
    await sleep(700)
    await shot('#measure-fruit', `02c_measure_landed_${tag}`)
    await click('Next fruit')
    // fruit 2 by keyboard: from 2 cm and yellowness 5
    await b.evaluate(`${labeled(ruler)}.focus()`)
    await key('ArrowRight', 76)
    await b.evaluate(`${labeled(strip)}.focus()`)
    await key('ArrowRight', 8)
    await click('Done measuring')
    const ok = (await count('#measure-fruit .handle')) === 1
    check(ok, 'measuring by keyboard is accepted')
    if (ok) {
      await b.evaluate(`document.querySelector('#measure-fruit .handle').focus()`)
      await key('ArrowRight', 5)
      await key('ArrowUp', 5)
      await click('Drop it')
      await sleep(700)
      await shot('#measure-fruit', `02d_measure_keyboard_${tag}`)
    }
  }
  await click('Measure the rest')
  await sleep(2200)
  await shot('#measure-fruit', `02e_measure_all_${tag}`)
  check((await count('#measure-fruit [data-dot]')) === 30, `all 30 fruit are on the map`)

  await shot('#choose-measurements', `02f_choose_start_${tag}`)
  await click('Mystery fruit A')
  await sleep(700)
  await shot('#choose-measurements', `02g_mystery_A_${tag}`)
  const maps = ['length and weight', 'weight and yellowness', 'length and sticker number', 'sticker number and yellowness', 'sticker number and weight']
  for (const [n, map] of maps.entries()) {
    await click(map)
    if (n === 0) await shot('#choose-measurements', `02h_guess_first_${tag}`)
    await click('Jumbled')
    await sleep(800)
    await shot('#choose-measurements', `02i_map_${n + 1}_${tag}`)
  }
  const [mx, my] = await center(`[...document.querySelectorAll('.l02-mystery')][1].querySelector('.l02-q')`)
  await tap(mx, my)
  await sleep(700)
  await shot('#choose-measurements', `02j_mystery_B_tapped_${tag}`)
  check((await text('[data-testid=neighbors]')).length > 0 && (await text('.l02-neighbors')).includes('mystery fruit B'), 'tapping the ?B dot picks it')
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
    for (const [name, run] of [['01', lesson01], ['02', lesson02]].filter(([n]) => !only || n === only)) {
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
const running = () => b.evaluate(`document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getComputedTiming().duration > 1).length`)
if (only !== '02') {
  await open('snowman/01-learning-from-examples')
  await click('Send the parade through')
  check((await running()) === 0, 'lesson 01: no running animation')
}
if (only !== '01') {
  await open('snowman/02-things-as-numbers')
  await click('Mystery fruit A')
  check((await running()) === 0, 'lesson 02: no running animation')
}

b.close()
console.log(failed ? `${failed} checks failed` : 'all checks passed')
process.exit(failed ? 1 : 0)
