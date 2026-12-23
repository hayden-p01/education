// Drives both plays of lessons 06 and 07 with a real mouse, finger and keyboard, in both themes at 1400px and 400px,
// and saves a screenshot of each mid-interaction state.
// usage: node interact-06-07.mjs <baseUrl> <outDir> [06|07 [port]]
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, sleep } from './cdp.mjs'

const [url, out, only, port] = process.argv.slice(2)
const base = url?.replace(/\/?$/, '/')
if (!base || !out || ![undefined, '06', '07'].includes(only)) {
  console.error(`usage: node interact-06-07.mjs <baseUrl> <outDir> [06|07 [port]] (got lesson "${only}")`)
  process.exit(2)
}
mkdirSync(out, { recursive: true })
const b = await launch(out, Number(port ?? 9344))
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

/** Moves a slider with the keyboard: to its start, then `steps` presses up. */
async function slide(label, steps) {
  await b.evaluate(`${labeled(label)}.focus()`)
  await key('Home', 1)
  await key('ArrowRight', steps)
}
const tab = (widget, label) => press(`[...document.querySelectorAll('#${widget} button')].find((e) => e.textContent === ${JSON.stringify(label)})`)

async function lesson06(tag) {
  await open('snowman/06-neural-networks')
  const wrong = () => num('#build-a-fence [data-testid=peaches-wrong]')
  await shot('#build-a-fence', `06a_fence_start_${tag}`)
  const first = await wrong()
  await track('Slide', 0.7)
  check((await wrong()) > 0, `one line: sliding changes ${first} -> ${await wrong()} wrong, never 0`)
  await click('Show me a best try')
  check((await wrong()) === 10, `best single line: ${await wrong()} wrong`)
  await shot('#build-a-fence', `06b_fence_one_${tag}`)
  await tab('build-a-fence', '2 lines')
  await click('Show me a best try')
  check((await wrong()) === 2, `best two lines: ${await wrong()} wrong`)
  await shot('#build-a-fence', `06c_fence_two_${tag}`)
  await tab('build-a-fence', '3 lines')
  for (const [i, turn] of [90, 210, 330].entries()) {
    await tab('build-a-fence', `Move line ${i + 1}`)
    await slide('Turn', turn / 5)
    await slide('Slide', 28)
  }
  check((await wrong()) === 0, `three lines set by hand: ${await wrong()} wrong`)
  await press(labeled('Slide the line out'))
  check((await wrong()) === 0, 'a small slide outward still works')
  await shot('#build-a-fence', `06d_fence_three_${tag}`)
  await click('Start over')
  check((await wrong()) > 2, `start over: ${await wrong()} wrong`)

  const net = () => num('#train-a-network [data-testid=net-wrong]')
  const train = async () => {
    await tab('train-a-network', 'Train')
    await center(`document.querySelector('#train-a-network .l06-chart')`)
    for (let i = 0; i < 60; i++) { await sleep(150); if (!(await text('#train-a-network [data-testid=net-result]')).startsWith('Training')) break }
  }
  await shot('#train-a-network', `06e_net_start_${tag}`)
  for (const steps of [1, 2]) {
    await tab('train-a-network', steps === 1 ? '1 step' : '2 steps')
    await train()
    check((await net()) > 0 && (await text('[data-testid=net-result]')).startsWith('Stuck'), `${steps} step(s): stuck at ${await net()} wrong`)
    await shot('#train-a-network', `06f_net_${steps}_${tag}`)
  }
  await tab('train-a-network', '3 steps')
  await train()
  check((await net()) === 0 && (await num('[data-testid=net-nudges]')) === 600, `3 steps: ${await net()} wrong after ${await num('[data-testid=net-nudges]')} nudges`)
  await shot('#train-a-network', `06g_net_3_${tag}`)
  const lines = []
  for (const i of [1, 2, 3]) {
    await tab('train-a-network', `Step ${i}`)
    lines.push(await b.evaluate(`document.querySelector('.l06-own-line').getAttribute('d')`))
    check((await text('#train-a-network .l06-own')).includes('against'), `step ${i} shows its own line and counts against`)
    await shot('#train-a-network', `06h_net_step${i}_${tag}`)
  }
  check(new Set(lines).size === 3, 'the three steps drew three different lines')
  await tab('train-a-network', 'New start')
  check((await num('[data-testid=net-nudges]')) === 0, 'a new start is untrained')
  await train()
  await tab('train-a-network', 'Step 1')
  check((await b.evaluate(`document.querySelector('.l06-own-line').getAttribute('d')`)) !== lines[0], 'step 1 learned a different line from the new start')
  await tab('train-a-network', '6 steps')
  await train()
  check((await net()) === 0, `6 steps: ${await net()} wrong`)
  await shot('#train-a-network', `06i_net_6_${tag}`)
}

async function lesson07(tag) {
  await open('snowman/07-good-enough')
  const state = async () => [await num('[data-testid=cut]'), (await text('[data-testid=right]')), await num('[data-testid=missed]'), await num('[data-testid=false]')]
  await shot('#sort-the-clips', `07a_never_${tag}`)
  const s0 = await state()
  check(s0.join() === '100,990,10,0' && (await text('[data-testid=percent]')) === '99%', `never alarm: cut ${s0.join(' / ')}`)
  for (let i = 0; i < 16; i++) await press(labeled('Lower the cut-off'))
  const s1 = await state()
  check(s1[0] === 20 && s1[2] === 0 && s1[3] === 250, `every fall caught: cut ${s1[0]}, missed ${s1[2]}, false alarms ${s1[3]}`)
  await shot('#sort-the-clips', `07b_all_caught_${tag}`)
  const [, y, w, , left] = await center(labeled('Cut-off'))
  await drag([left + w * 0.2, y], [left + w * 0.75, y], touch)
  const s2 = await state()
  check(s2[0] > 50 && s2[2] > 0, `dragging the cut-off up: cut ${s2[0]}, missed ${s2[2]}, false ${s2[3]}`)
  for (const [cost, best] of [['1', 70], ['20', 45], ['200', 20]]) {
    await tab('sort-the-clips', cost)
    await click('Go to the cheapest cut-off')
    check((await num('[data-testid=cut]')) === best && (await num('[data-testid=best]')) === best, `a miss worth ${cost}: cheapest cut-off ${await num('[data-testid=cut]')}`)
  }
  await tab('sort-the-clips', '20')
  await click('Go to the cheapest cut-off')
  await shot('#sort-the-clips', `07c_cheapest_${tag}`)
  await press(labeled('Lower the cut-off'))
  await slide('Cut-off', 0)
  check((await num('[data-testid=false]')) === 990, 'cut-off 0: 990 nights disturbed')
  await shot('#sort-the-clips', `07d_always_${tag}`)

  const row = (g) => text(`#who-pays [data-group=${g}]`)
  await shot('#who-pays', `07e_overall_${tag}`)
  check((await text('[data-testid=overall]')).startsWith('50 of 55'), `overall: ${await text('[data-testid=overall]')}`)
  await click('Split the results by group')
  check((await row('frame')).includes('0 of 5') && (await row('others')).includes('10 of 10'), `split: ${await row('frame')}`)
  await shot('#who-pays', `07f_split_${tag}`)
  await click('Add walking-frame examples')
  check((await row('frame')).includes('4 of 5') && (await text('[data-testid=overall]')).startsWith('53 of 55'), `retrained: ${await row('frame')}, others ${await row('others')}`)
  await shot('#who-pays', `07g_retrained_${tag}`)
  await tab('who-pays', 'Start over')
  check((await count('#who-pays [data-group]')) === 0, 'start over hides the split')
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
    for (const [name, run] of [['06', lesson06], ['07', lesson07]].filter(([n]) => !only || n === only)) {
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
if (only !== '07') {
  await open('snowman/06-neural-networks')
  await tab('train-a-network', '3 steps')
  await tab('train-a-network', 'Train')
  check((await num('[data-testid=net-nudges]')) === 600 && (await num('#train-a-network [data-testid=net-wrong]')) === 0, 'lesson 06: training jumps to the end with no animation')
}
if (only !== '06') {
  await open('snowman/07-good-enough')
  await press(labeled('Lower the cut-off'))
  check((await b.evaluate(`document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getComputedTiming().duration > 1).length`)) === 0, 'lesson 07: no running animation')
}

b.close()
console.log(failed ? `${failed} checks failed` : 'all checks passed')
process.exit(failed ? 1 : 0)
