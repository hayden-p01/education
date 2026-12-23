// The lesson 03 chart, driven by three dials. Lesson 03's Chart names the sides by itself; here the
// dials decide which side is which, and each fruit shows what it adds to the wrongness.
import { FRUIT, fromUnit, type Point } from '../../logic/fruit'
import { cost, isWrong, lineEnds, mistakes, scoreOf, wrongness, type Dials } from '../../logic/train'
import { FruitIcon } from '../FruitIcon'
import { LEFT, sidePolygon, SIZE, TOP, toXY } from '../geometry'

const side = (dials: Dials, sign: 1 | -1) =>
  sidePolygon({ score: (p: Point) => scoreOf(dials, p), kindOf: () => 'apple', wrong: [] }, sign)

export function DialChart({ dials }: { dials: Dials }) {
  const ends = lineEnds(dials)
  return (
    <div className="chart-box">
      <p className="side-key">
        {(['apple', 'banana'] as const).map((kind) => (
          <span key={kind}>
            <span className={`swatch side-${kind}`} aria-hidden="true" />
            {kind} side
          </span>
        ))}
      </p>
      <svg
        className="fruit-chart"
        viewBox="0 36 432 428"
        role="img"
        aria-label={`Chart of ${FRUIT.length} fruit by length and yellowness with the line. ${mistakes(dials)} fruit are on the wrong side. Wrongness ${wrongness(dials).toFixed(2)}.`}
      >
        <rect className="plot-bg" x={LEFT} y={TOP} width={SIZE} height={SIZE} />
        <polygon className="side-apple" points={side(dials, -1)} />
        <polygon className="side-banana" points={side(dials, 1)} />
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} className="grid" d={`M${LEFT + i * 36} ${TOP}V${TOP + SIZE}M${LEFT} ${TOP + i * 36}H${LEFT + SIZE}`} />
        ))}
        {[4, 8, 12, 16, 20, 24].map((t) => (
          <text key={t} className="tick-text" x={toXY({ length: t, yellow: 0 })[0]} y={TOP + SIZE + 18} textAnchor="middle">
            {t}
          </text>
        ))}
        {[0, 2, 4, 6, 8, 10].map((t) => (
          <text key={t} className="tick-text" x={LEFT - 9} y={toXY(fromUnit([0, t]))[1] + 5} textAnchor="end">
            {t}
          </text>
        ))}
        <text className="axis-text" x={LEFT + SIZE / 2} y={TOP + SIZE + 46} textAnchor="middle">
          length in cm →
        </text>
        <text className="axis-text" transform={`translate(19 ${TOP + SIZE / 2}) rotate(-90)`} textAnchor="middle">
          yellowness, 0 to 10 →
        </text>
        {FRUIT.map((f) => {
          const c = cost(dials, f)
          const [x, y] = toXY(f)
          return c > 0.1 ? <circle key={`${f.length}-${f.yellow}`} className="l04-halo" cx={x} cy={y} r={11 + Math.min(c, 4) * 6} /> : null
        })}
        {ends && <path className="divider" d={`M${toXY(ends[0]).join(' ')}L${toXY(ends[1]).join(' ')}`} />}
        {FRUIT.map((f) => {
          const [x, y] = toXY(f)
          return (
            <g key={`${f.length}-${f.yellow}`} transform={`translate(${x} ${y})`}>
              {isWrong(dials, f) && <circle className="wrong-ring" r="17" />}
              <FruitIcon kind={f.kind} yellow={f.yellow} />
            </g>
          )
        })}
      </svg>
      <p className="l04-key">
        <span>
          <span className="l04-key-halo" aria-hidden="true" /> pink glow: what that fruit adds to the wrongness
        </span>
        <span>
          <span className="ring-key" aria-hidden="true" /> wrong side
        </span>
      </p>
    </div>
  )
}
