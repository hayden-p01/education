import { BANANAS, judge, MYSTERY, type Line, type MysteryId } from './fruit'

/** The words under a dropped fruit, worked out from the line in use. */
export function verdictFor(id: MysteryId, line: Line): { said: string; detail: string } {
  const j = judge(line)
  const fruit = MYSTERY[id]
  const said = j.kindOf(fruit)
  const score = Math.abs(j.score(fruit))
  const scoreText = `Score: ${score.toFixed(1)} grid squares onto the ${said} side.`
  if (id === 'apple' || id === 'banana') {
    const close = score < 0.7 ? ' It was a close call.' : ''
    return { said, detail: `${scoreText} It really is ${fruit.name}, so the line is ${said === id ? 'right' : 'wrong'}.${close}` }
  }
  let detail = `${scoreText} But it is ${fruit.name}. The line has only two names to give, so it gives one of them.`
  if (id === 'lemon' && said === 'banana' && j.kindOf(MYSTERY.banana) === 'banana' && score > j.score(MYSTERY.banana))
    detail += ` It even scores higher than the real new banana (${j.score(MYSTERY.banana).toFixed(1)}).`
  if (id === 'cucumber' && said === 'banana') {
    const beaten = BANANAS.filter((b) => j.score(b) < score).length
    detail += ` It is farther from the line than ${beaten} of the ${BANANAS.length} real bananas on the chart.`
  }
  return { said, detail }
}
