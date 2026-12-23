// Drives both plays of lesson 03 with a real mouse, finger and keyboard, in both themes at 1400px and 400px,
// and saves a screenshot of each mid-interaction state.
// usage: node interact.mjs <baseUrl> <outDir>
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, sleep } from './cdp.mjs'

const [url, out] = process.argv.slice(2)
const base = url?.replace(/\/?$/, '/')
mkdirSync(out, { recursive: true })
const b = await launch(out, 9334)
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
const mistakes = () => b.evaluate(`Number(document.querySelector('[data-testid=mistakes]').textContent)`)
/** Center of an element in the viewport, after scrolling it to the middle. */
const center = (expr) => b.evaluate(`(() => { const e = ${expr}; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height] })()`)
const button = (text) => `[...document.querySelectorAll('button')].find((e) => e.textContent.startsWith(${JSON.stringify(text)}))`
async function click(text) {
  const [x, y] = await center(button(text))
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 })
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 })
  await sleep(80)
}
/** Chart coordinates (456 wide) of the first chart to viewport pixels. */
const chartPoint = (vx, vy) => b.evaluate(`(() => { const r = document.querySelector('#draw-the-line svg').getBoundingClientRect(); return [r.left + ${vx} * r.width / 456, r.top + ${vy} * r.width / 456] })()`)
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
const handle = (i) => `document.querySelectorAll('#draw-the-line .handle')[${i}]`
const toX = (length) => 52 + ((length - 4) / 20) * 360
const toY = (yellow) => 408 - (yellow / 10) * 360

for (const theme of ['light', 'dark']) {
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.clear(); localStorage.setItem('ml-dl-theme', '${theme}') } catch {}` })
  for (const width of [1400, 400]) {
    const touch = width === 400
    const tag = `${theme}_${width}`
    console.log(tag, touch ? '(finger)' : '(mouse)')
    errors = []
    await b.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: touch })
    await b.send('Emulation.setTouchEmulationEnabled', { enabled: touch })
    await b.send('Page.navigate', { url: base + 'snowman/03-drawing-the-line' })
    for (let i = 0; i < 80; i++) { await sleep(100); if (await b.evaluate(`!!document.querySelector('[data-testid=mistakes]')`)) break }
    await sleep(500)

    const start = await mistakes()
    await shot('#draw-the-line', `1_start_${tag}`)

    // play 1, step 1: drag the upright line
    let h = await center(handle(0))
    check(h[2] >= 44 && h[3] >= 44, `handle is a ${h[2]}x${h[3]} target`)
    const scrollBefore = await b.evaluate('scrollY')
    await drag(h, [(await chartPoint(toX(10.6), 0))[0], h[1] + 60], touch)
    check((await mistakes()) === 5, `dragging the upright line: ${start} -> ${await mistakes()} wrong`)
    check((await b.evaluate('scrollY')) === scrollBefore, 'the page did not scroll while dragging')
    await shot('#draw-the-line', `2_length_${tag}`)
    await b.evaluate(`${handle(0)}.focus()`)
    await key('ArrowRight', 20)
    check((await mistakes()) !== 5, `arrow keys move the upright line (${await mistakes()} wrong)`)
    await shot('#draw-the-line', `3_length_keyboard_${tag}`)

    // step 2: color only
    await click('2. Color only')
    h = await center(handle(0))
    await drag(h, [h[0], (await chartPoint(0, toY(7.1)))[1]], touch)
    check((await mistakes()) === 8, `dragging the flat line: ${await mistakes()} wrong`)
    await shot('#draw-the-line', `4_color_${tag}`)

    // step 3: both ends
    await click('3. Both')
    await shot('#draw-the-line', `5_both_start_${tag}`)
    const bothStart = await mistakes()
    for (const [i, p] of [[0, [13.7, 0.2]], [1, [7.8, 9.9]]]) {
      h = await center(handle(i))
      await drag(h, await chartPoint(toX(p[0]), toY(p[1])), touch)
    }
    const both = await mistakes()
    check(both <= 2, `dragging both ends: ${bothStart} -> ${both} wrong`)
    await shot('#draw-the-line', `6_both_solved_${tag}`)

    // a clumsy line: nearly flat through the middle, then off to one side
    h = await center(handle(0))
    await drag(h, await chartPoint(toX(23), toY(9.8)), touch)
    h = await center(handle(1))
    await drag(h, await chartPoint(toX(5), toY(9.6)), touch)
    check(true, `line pushed to the top edge: ${await mistakes()} wrong`)
    await shot('#draw-the-line', `7_edge_${tag}`)
    await click('Show me a best line')
    check((await mistakes()) === 1, 'best line button: 1 wrong')
    await shot('#draw-the-line', `8_best_${tag}`)

    // play 2
    await shot('#new-arrivals', `9_arrivals_empty_${tag}`)
    for (const [label, file] of [['A new apple', 'apple'], ['A new banana', 'banana'], ['A lemon', 'lemon']]) {
      await click(label)
      await sleep(900)
      await shot('#new-arrivals', `10_${file}_${tag}`)
    }
    const lemon = await b.evaluate(`document.querySelector('.verdict').textContent`)
    check(lemon.includes('Banana') && lemon.includes('it is a lemon'), 'the lemon is called a banana')
    await click('A cucumber')
    await sleep(900)
    await shot('#new-arrivals', `11_cucumber_${tag}`)

    // the folds
    await b.evaluate(`document.querySelectorAll('.prose details').forEach((d) => (d.open = true))`)
    await sleep(200)
    await shot('details.peek', `12_peek_${tag}`)
    await shot('.tell', `13_tell_${tag}`)
    const over = await b.evaluate('document.documentElement.scrollWidth - innerWidth')
    check(over <= 0, `no horizontal overflow with everything open (${over}px)`)
    check(errors.length === 0, `no console errors or warnings ${errors.slice(0, 3).join(' | ')}`)
  }
}

// reduced motion: a dropped fruit appears without animation
await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
await b.send('Page.navigate', { url: base + 'snowman/03-drawing-the-line' })
for (let i = 0; i < 80; i++) { await sleep(100); if (await b.evaluate(`!!document.querySelector('[data-testid=mistakes]')`)) break }
await sleep(300)
await click('A lemon')
const running = await b.evaluate(`document.getAnimations().filter((a) => a.playState === 'running' && (a.effect.getComputedTiming().duration > 1)).length`)
console.log('reduced motion')
check(running === 0, `no running animation (${running})`)

b.close()
console.log(failed ? `${failed} checks failed` : 'all checks passed')
process.exit(failed ? 1 : 0)
