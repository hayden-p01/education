// Every claim the lesson makes about its invented fruit.
import { describe, expect, it } from 'vitest'
import { APPLES, bananaRule, BANANAS, bestSingle, coefficients, FRUIT, flatLine, GOOD_LINE, judge, MYSTERY, unit, uprightLine, type Line, type Point } from './fruit'

/** Fewest mistakes over a fine grid of every straight line on the chart. */
function bestStraight(): number {
  let best = FRUIT.length
  const pts = FRUIT.map((f) => ({ u: unit(f), banana: f.kind === 'banana' }))
  for (let deg = 0; deg < 180; deg += 0.25) {
    const [nx, ny] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)]
    const proj = pts.map((p) => ({ v: p.u[0] * nx + p.u[1] * ny, banana: p.banana })).sort((a, b) => a.v - b.v)
    let bananasBelow = 0
    let applesBelow = 0
    for (const p of proj) {
      if (p.banana) bananasBelow++
      else applesBelow++
      const wrong = bananasBelow + (APPLES.length - applesBelow)
      best = Math.min(best, wrong, FRUIT.length - wrong)
    }
  }
  return best
}

describe('lesson 03 fruit', () => {
  it('has as many apples as bananas, all on the chart', () => {
    expect(APPLES).toHaveLength(15)
    expect(BANANAS).toHaveLength(15)
    for (const f of [...FRUIT, ...Object.values(MYSTERY)])
      for (const v of unit(f)) {
        expect(v).toBeGreaterThan(0)
        expect(v).toBeLessThan(10)
      }
  })
  it('keeps the drawn fruit far enough apart to tell apart', () => {
    const d = FRUIT.flatMap((a, i) => FRUIT.slice(i + 1).map((b) => Math.hypot(unit(a)[0] - unit(b)[0], unit(a)[1] - unit(b)[1])))
    expect(Math.min(...d)).toBeGreaterThan(0.6) // 0.6 units is about 22 px on the 360 px chart
  })
  it('drops new fruit onto free spots', () => {
    const all = Object.values(MYSTERY)
    for (const m of all)
      for (const o of [...FRUIT, ...all.filter((x) => x !== m)])
        expect(Math.hypot(unit(m)[0] - unit(o)[0], unit(m)[1] - unit(o)[1]), `${m.name} vs ${o.length}, ${o.yellow}`).toBeGreaterThan(0.75)
  })
  it('cannot be separated by either measurement alone', () => {
    expect(bestSingle('length').mistakes).toBe(5)
    expect(bestSingle('yellow').mistakes).toBe(8)
    expect(judge(uprightLine(bestSingle('length').at)).wrong).toHaveLength(5)
    expect(judge(flatLine(bestSingle('yellow').at)).wrong).toHaveLength(bestSingle('yellow').mistakes)
  })
  it('is separated far better by a slanted line, with one stubborn golden apple', () => {
    const j = judge(GOOD_LINE)
    expect(j.wrong).toEqual([{ kind: 'apple', length: 10.9, yellow: 6.6 }])
    expect(bestStraight()).toBe(1)
  })
  it('names the sides the same way whichever end of the line comes first', () => {
    const reversed: Line = [GOOD_LINE[1], GOOD_LINE[0]]
    expect(judge(reversed).wrong).toEqual(judge(GOOD_LINE).wrong)
    expect(judge(reversed).kindOf(BANANAS[0])).toBe('banana')
  })
  it('calls the lemon a banana, more firmly than a real banana, and the cucumber more firmly still', () => {
    const j = judge(GOOD_LINE)
    const at = (p: Point) => j.score(p)
    expect(j.kindOf(MYSTERY.apple)).toBe('apple')
    expect(j.kindOf(MYSTERY.banana)).toBe('banana')
    expect(j.kindOf(MYSTERY.lemon)).toBe('banana')
    expect(at(MYSTERY.lemon)).toBeGreaterThan(at(MYSTERY.banana))
    expect(at(MYSTERY.cucumber)).toBeGreaterThan(at(MYSTERY.lemon))
  })
  it('writes a line as a × length + b × yellowness = c', () => {
    const { a, b, c } = coefficients(GOOD_LINE)
    expect([a, b, c]).toEqual([1, expect.closeTo(0.6), expect.closeTo(13.7)])
    expect(coefficients(flatLine(4))).toEqual({ a: 0, b: 1, c: 4 })
  })
})

describe('the banana rule', () => {
  it('agrees with the line for every fruit, whichever way the line lies', () => {
    for (const line of [GOOD_LINE, flatLine(5), uprightLine(11), [GOOD_LINE[1], GOOD_LINE[0]] as Line, [{ length: 6, yellow: 1 }, { length: 20, yellow: 9 }] as Line]) {
      const { a, b, c, op } = bananaRule(line)
      for (const f of FRUIT) {
        const v = a * f.length + b * f.yellow
        expect(op === '>' ? v > c : v < c).toBe(judge(line).kindOf(f) === 'banana')
      }
    }
  })
})
