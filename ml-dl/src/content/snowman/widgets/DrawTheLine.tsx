import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { Widget } from '../../../components/Widget'
import { bestSingle, FRUIT, flatLine, judge, LENGTH_MAX, LENGTH_MIN, unit, uprightLine, YELLOW_MAX, YELLOW_MIN, type Line, type Point } from '../logic/fruit'
import { Chart } from './Chart'
import { outsideHandle, pointAt, toXY, VIEW_H, VIEW_W } from './geometry'
import { BEST_LINE, type LineLab, type Mode } from './useLineLab'

const TABS: { mode: Mode; label: string }[] = [
  { mode: 'length', label: '1. Length only' },
  { mode: 'yellow', label: '2. Color only' },
  { mode: 'both', label: '3. Both' },
]
const TASK: Record<Mode, string> = {
  length: 'Drag the round handle above the chart to slide the line left and right. It can only ask one thing: how long? Can you get every fruit right?',
  yellow: 'Now the line lies flat, so it only asks: how yellow? Drag the handle at its right end up and down.',
  both: 'Drag the two round handles. Tilt the line so that it uses length and color together.',
}

function verdict(mode: Mode, wrong: number): string {
  if (mode === 'both') {
    if (wrong <= 1) return 'That is as good as any straight line can do. One long, yellowish apple looks too much like a banana.'
    if (wrong <= 4) return 'Already better than one measurement can manage. Try a slightly different tilt.'
    return 'Keep tilting. The apples sit toward the bottom left.'
  }
  const best = bestSingle(mode).mistakes
  const what = mode === 'length' ? 'length' : 'color'
  return wrong === best ? `That is as good as ${what} alone gets: ${best} fruit on the wrong side.` : 'You can do better. Keep sliding.'
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const round = (v: number) => Math.round(v * 10) / 10

export function DrawTheLine({ lab }: { lab: LineLab }) {
  const { mode, lines, found } = lab
  const line = lines[mode]
  const wrong = judge(line).wrong.length
  const box = useRef<HTMLDivElement>(null)

  /** Move handle `i` of the current line to `p`. */
  const move = (i: number, p: Point) => {
    const q = { length: round(clamp(p.length, LENGTH_MIN, LENGTH_MAX)), yellow: round(clamp(p.yellow, YELLOW_MIN, YELLOW_MAX)) }
    if (mode === 'length') return lab.setLine(mode, uprightLine(q.length))
    if (mode === 'yellow') return lab.setLine(mode, flatLine(q.yellow))
    const next: Line = i === 0 ? [q, line[1]] : [line[0], q]
    const [a, b] = [unit(next[0]), unit(next[1])]
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) >= 1) lab.setLine(mode, next) // two ends on one spot make no line
  }
  const fromPointer = (e: { clientX: number; clientY: number }) => pointAt(box.current!.querySelector('svg')!.getBoundingClientRect(), e.clientX, e.clientY)

  const drag = (i: number) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault()
      e.currentTarget.focus()
      e.currentTarget.setPointerCapture?.(e.pointerId)
    },
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) move(i, fromPointer(e))
    },
  })

  const keys = (i: number) => (e: KeyboardEvent) => {
    const step = e.shiftKey ? 5 : 1
    const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    const dy = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0
    if (!dx && !dy) return
    e.preventDefault()
    const p = line[i]
    move(i, { length: p.length + dx * step * 0.2, yellow: p.yellow + dy * step * 0.1 })
  }

  const style = ([x, y]: [number, number]) => ({ left: `${(x / VIEW_W) * 100}%`, top: `${(y / VIEW_H) * 100}%` })

  return (
    <Widget id="draw-the-line" title="Put the apples on one side and the bananas on the other">
      <div className="btnrow lab-tabs" role="group" aria-label="What the line may use">
        {TABS.map((t) => (
          <button key={t.mode} type="button" className={mode === t.mode ? 'btn on' : 'btn'} aria-pressed={mode === t.mode} onClick={() => lab.setMode(t.mode)}>
            {t.label}
          </button>
        ))}
      </div>
      <p className="lab-task">{TASK[mode]}</p>
      <p className="lab-score" aria-live="polite">
        <b data-testid="mistakes">{wrong}</b> of {FRUIT.length} fruit on the wrong side <span className="ring-key" aria-hidden="true" />
      </p>
      <div className="chart-box" ref={box}>
        <Chart
          line={line}
          label={`Chart of ${FRUIT.length} fruit by length and yellowness, with your dividing line. ${wrong} fruit are on the wrong side.`}
          onPick={(x, y) => {
            const p = fromPointer({ clientX: x, clientY: y })
            const far = (q: Point) => Math.hypot(unit(q)[0] - unit(p)[0], unit(q)[1] - unit(p)[1])
            move(far(line[0]) <= far(line[1]) ? 0 : 1, p)
          }}
          overlay={
            mode === 'both' ? (
              [0, 1].map((i) => (
                <button
                  key={i}
                  type="button"
                  className="handle"
                  style={style(toXY(line[i]))}
                  aria-label={`End ${i + 1} of the line, at ${line[i].length} cm and yellowness ${line[i].yellow}. Move with the arrow keys.`}
                  onKeyDown={keys(i)}
                  {...drag(i)}
                />
              ))
            ) : (
              <button
                type="button"
                role="slider"
                className={`handle handle-${mode}`}
                style={style(outsideHandle(mode, line))}
                aria-label={mode === 'length' ? 'Where the line cuts length' : 'Where the line cuts yellowness'}
                aria-orientation={mode === 'length' ? 'horizontal' : 'vertical'}
                aria-valuemin={mode === 'length' ? LENGTH_MIN : YELLOW_MIN}
                aria-valuemax={mode === 'length' ? LENGTH_MAX : YELLOW_MAX}
                aria-valuenow={mode === 'length' ? line[0].length : line[0].yellow}
                aria-valuetext={mode === 'length' ? `${line[0].length} cm` : `yellowness ${line[0].yellow}`}
                onKeyDown={keys(1)}
                {...drag(1)}
              />
            )
          }
        >
          {mode !== 'both' && <path className="stem" d={`M${toXY(line[1]).join(' ')}L${outsideHandle(mode, line).join(' ')}`} />}
        </Chart>
      </div>
      <p className="lab-verdict">{verdict(mode, wrong)}</p>
      <p className="lab-best-title">Your best so far in each step (fewest on the wrong side)</p>
      <dl className="lab-best" aria-label="Fewest fruit on the wrong side that you have found">
        {TABS.map((t) => (
          <div key={t.mode}>
            <dt>{t.label.slice(3)}</dt>
            <dd>{found[t.mode] ?? <span className="untried">not tried</span>}</dd>
          </div>
        ))}
      </dl>
      <p className="lab-note">Fruit measurements are invented for this lesson.</p>
      <div className="btnrow">
        <button type="button" className="btn" onClick={() => lab.setLine(mode, BEST_LINE[mode]())}>
          Show me a best line
        </button>
        <button type="button" className="btn" onClick={lab.reset}>
          Start over
        </button>
      </div>
    </Widget>
  )
}
