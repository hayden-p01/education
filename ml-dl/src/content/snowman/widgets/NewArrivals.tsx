import { useState } from 'react'
import { Widget } from '../../../components/Widget'
import { GOOD_LINE, judge, MYSTERY, type MysteryId } from '../logic/fruit'
import { verdictFor } from '../logic/verdict'
import { Chart } from './Chart'
import { FruitIcon } from './FruitIcon'
import { toXY, translateTo } from './geometry'
import type { LineLab } from './useLineLab'

const IDS = Object.keys(MYSTERY) as MysteryId[]

export function NewArrivals({ lab }: { lab: LineLab }) {
  const mine = lab.lines.both
  const myWrong = judge(mine).wrong.length
  const tried = lab.found.both !== undefined
  const [choice, setChoice] = useState<'mine' | 'good'>()
  const use = choice ?? (tried && myWrong <= 4 ? 'mine' : 'good')
  const same = tried && myWrong === judge(GOOD_LINE).wrong.length
  const line = same || use === 'mine' ? mine : GOOD_LINE
  const [dropped, setDropped] = useState<MysteryId[]>([])
  const latest = dropped[dropped.length - 1]
  const j = judge(line)

  // the foot of the perpendicular from the newest fruit to the line: its length is the score
  const measure = () => {
    const [ax, ay] = toXY(line[0])
    const [bx, by] = toXY(line[1])
    const [px, py] = toXY(MYSTERY[latest])
    const t = ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)
    const [fx, fy] = [ax + t * (bx - ax), ay + t * (by - ay)]
    return { d: `M${px} ${py}L${fx} ${fy}`, x: (px + fx) / 2, y: (py + fy) / 2 }
  }
  const stroke = latest && measure()
  const words = latest && verdictFor(latest, line)

  return (
    <Widget id="new-arrivals" title="New arrivals: what does the line call them?">
      {same ? (
        <p className="lab-note">Using your line. It does as well as a straight line can here.</p>
      ) : (
        <div className="btnrow lab-tabs" role="group" aria-label="Which line to use">
          <button type="button" className={use === 'mine' ? 'btn on' : 'btn'} aria-pressed={use === 'mine'} onClick={() => setChoice('mine')}>
            Your line ({myWrong} wrong)
          </button>
          <button type="button" className={use === 'good' ? 'btn on' : 'btn'} aria-pressed={use === 'good'} onClick={() => setChoice('good')}>
            A good line ({judge(GOOD_LINE).wrong.length} wrong)
          </button>
        </div>
      )}
      <p className="lab-task">Drop fruit onto the chart, one at a time. Guess what the line will say before you press.</p>
      <div className="btnrow lab-drop" role="group" aria-label="Fruit to drop">
        {IDS.map((id) => (
          <button key={id} type="button" className="btn" onClick={() => setDropped((d) => [...d.filter((x) => x !== id), id])}>
            {MYSTERY[id].button}
          </button>
        ))}
      </div>
      <div className={words ? 'verdict' : 'verdict is-empty'} aria-live="polite">
        {words ? (
          <>
            <p className="verdict-said" key={`${latest}-${use}`}>
              {MYSTERY[latest].button.replace('A ', 'The ')}: “{words.said === 'banana' ? 'Banana.' : 'Apple.'}”
            </p>
            <p>{words.detail}</p>
          </>
        ) : (
          <p className="verdict-empty">Nothing dropped yet.</p>
        )}
      </div>
      <div className="chart-box">
        <Chart line={line} label={latest ? `${MYSTERY[latest].button} dropped on the chart: the line says ${j.kindOf(MYSTERY[latest])}.` : 'The fruit chart with the dividing line, waiting for new fruit.'}>
          {stroke && <path className="measure-halo" d={stroke.d} />}
          {stroke && <path className="measure" d={stroke.d} />}
          {dropped.map((id) => (
            <g key={id} transform={translateTo(MYSTERY[id])}>
              <g className={id === latest ? 'arrival is-latest' : 'arrival'}>
                <circle className="arrival-ring" r="20" />
                <FruitIcon kind={id} yellow={MYSTERY[id].yellow} />
              </g>
            </g>
          ))}
          {stroke && (
            <text className="measure-text" x={stroke.x} y={stroke.y - 6} textAnchor="middle">
              {Math.abs(j.score(MYSTERY[latest])).toFixed(1)}
            </text>
          )}
        </Chart>
      </div>
    </Widget>
  )
}
