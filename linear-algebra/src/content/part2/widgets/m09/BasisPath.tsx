import { useRef, useState } from 'react'
import { Controls, Readout, Select, Widget, fmt, useSweep, useUid, type Notebook, type Vec2 } from '../../../../components'
import { apply, fromColumns, columns, type Mat2 } from '../../../../components/linalg'
import { Handle } from './Handle'
import { Legend } from './Legend'
import { NbFollow } from './NbFollow'
import { BASIS_OPTIONS, basisMatrix, changeMatrix, coordsIn, type BasisName } from './m09Math'

const W = 420
const K = 36 // px per unit
const LIM = 5.5
const BLIM = 4 // followed basis entries stay inside this range, so the arrows stay on the canvas
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const f = (x: number) => fmt(x, 2)
const pair = (v: readonly number[]) => `(${v.map(f).join(', ')})`

type Pick = BasisName | 'cell'

export type BasisPathProps = {
  /** Notebook and variable names to follow (optional): `x` is a length-2 arrow in standard coordinates, `B` a 2 by 2 matrix whose columns are basis B. */
  follow?: { nb: Notebook; x?: string; B?: string }
}

/** Three places to stand: B-coordinates, standard coordinates, C-coordinates. One arrow, three lists. */
export function BasisPath({ follow }: BasisPathProps = {}) {
  const uid = useUid()
  const svgRef = useRef<SVGSVGElement>(null)
  const [bName, setBName] = useState<Pick>('skew')
  const [cName, setCName] = useState<BasisName>('rotated')
  const [cellB, setCellB] = useState<Mat2>([2, 1, 0, 1])
  const [x, setX] = useState<Vec2>([3, 2])
  const [stage, setStage] = useState(0)
  const anim = useSweep({ from: 0, to: 3, steps: 3, value: stage, setValue: setStage })

  const B = bName === 'cell' ? cellB : basisMatrix(bName)
  const C = basisMatrix(cName)
  const cB = coordsIn(B, x)
  const cC = coordsIn(C, x)
  const BtoC = changeMatrix(B, C)
  const [b1, b2] = columns(B)
  const [c1, c2] = columns(C)

  const X = (v: number) => W / 2 + v * K
  const Y = (v: number) => W / 2 - v * K
  const P = (v: Vec2) => `${X(v[0])},${Y(v[1])}`
  const toMath = (px: number, py: number): Vec2 => [(px - W / 2) / K, (W / 2 - py) / K]
  const snap = (v: number) => Math.round(v * 4) / 4
  const drag = (px: number, py: number) => {
    const m = toMath(px, py)
    setX([snap(clamp(m[0], -LIM, LIM)), snap(clamp(m[1], -LIM, LIM))])
  }
  const nudge = (dx: number, dy: number) => drag(X(x[0]) + dx, Y(x[1]) + dy)

  const gridLines = (M: Mat2, cls: string) => {
    const [u, v] = columns(M)
    const lines: React.ReactNode[] = []
    const n = 12
    for (let i = -n; i <= n; i++) {
      lines.push(<line key={`${cls}a${i}`} className={cls} x1={X(i * u[0] - n * v[0])} y1={Y(i * u[1] - n * v[1])} x2={X(i * u[0] + n * v[0])} y2={Y(i * u[1] + n * v[1])} />)
      lines.push(<line key={`${cls}b${i}`} className={cls} x1={X(i * v[0] - n * u[0])} y1={Y(i * v[1] - n * u[1])} x2={X(i * v[0] + n * u[0])} y2={Y(i * v[1] + n * u[1])} />)
    }
    return lines
  }

  const walk = (a: Vec2, b: Vec2, ca: number, cb2: number): Vec2[] => [[0, 0], [a[0] * ca, a[1] * ca], [a[0] * ca + b[0] * cb2, a[1] * ca + b[1] * cb2]]
  const pathB = cB ? walk(b1, b2, cB[0], cB[1]) : null
  const pathC = cC ? walk(c1, c2, cC[0], cC[1]) : null
  const pathS = walk([1, 0], [0, 1], x[0], x[1])
  const poly = (pts: Vec2[]) => pts.map(P).join(' ')
  /** A coordinate number written beside a leg of a walk (violet: the coordinates are the numbers). */
  const legLabel = (key: string, from: Vec2, to: Vec2, value: number, dx: number, dy: number) => {
    if (Math.abs(value) < 0.05) return null
    const mx = (from[0] + to[0]) / 2
    const my = (from[1] + to[1]) / 2
    return (
      <text key={key} className="m09-lab m09-lab-d" x={clamp(X(mx) + dx, 14, W - 24)} y={clamp(Y(my) + dy, 16, W - 8)}>
        {f(value)}
      </text>
    )
  }

  const e1 = apply(B, [1, 0])
  const stageText = ['B-coordinates: count steps along b₁ then b₂', 'Standard: B turns those counts into x', 'C-coordinates: C⁻¹ turns x into counts along c₁, c₂', 'Direct route from B to C: C⁻¹B'][stage] ?? ''
  const basisOptions: { value: Pick; label: string }[] = follow?.B ? [...BASIS_OPTIONS, { value: 'cell', label: 'From the cell (B)' }] : BASIS_OPTIONS

  return (
    <Widget title="Three places to stand" id="m09-basis-path" ref={anim.ref}>
      <Controls anim={anim} label="Walk through the three coordinate lists">
        <Select<Pick> label="Basis B" value={bName} options={basisOptions} onChange={setBName} />
        <Select<BasisName> label="Basis C" value={cName} options={BASIS_OPTIONS} onChange={setCName} />
      </Controls>
      <Legend
        items={[
          { c: 'n', text: 'the arrow x (never moves)' },
          { c: 'a', text: 'basis B: arrows, grid and walk' },
          { c: 'c', text: 'basis C: arrows, grid and walk' },
          { c: 'd', text: 'coordinates (the numbers)' },
        ]}
      />
      <svg ref={svgRef} className="m09-svg" viewBox={`0 0 ${W} ${W}`} role="img" aria-label={`One vector x = ${pair(x)} drawn on the basis B grid and the basis C grid. Its B-coordinates are ${cB ? pair(cB) : 'undefined'} and its C-coordinates are ${cC ? pair(cC) : 'undefined'}.`}>
        <defs>
          <clipPath id={`${uid}clip`}>
            <rect x={0} y={0} width={W} height={W} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${uid}clip)`}>
          {gridLines(fromColumns([1, 0], [0, 1]), 'm09-gstd')}
          {stage >= 2 && cC && gridLines(C, 'm09-gc')}
          {stage !== 2 && cB && gridLines(B, 'm09-gb')}
          {stage >= 1 && <polyline className="m09-walk m09-walk-s" points={poly(pathS)} />}
          {(stage === 0 || stage === 3) && pathB && <polyline className="m09-walk m09-walk-a" points={poly(pathB)} />}
          {(stage === 2 || stage === 3) && pathC && <polyline className="m09-walk m09-walk-c" points={poly(pathC)} />}
          <line className="m09-arrow m09-arrow-a" x1={X(0)} y1={Y(0)} x2={X(b1[0])} y2={Y(b1[1])} />
          <line className="m09-arrow m09-arrow-a" x1={X(0)} y1={Y(0)} x2={X(b2[0])} y2={Y(b2[1])} />
          <line className="m09-arrow m09-arrow-c" x1={X(0)} y1={Y(0)} x2={X(c1[0])} y2={Y(c1[1])} />
          <line className="m09-arrow m09-arrow-c" x1={X(0)} y1={Y(0)} x2={X(c2[0])} y2={Y(c2[1])} />
          <line className="m09-arrow m09-arrow-x" x1={X(0)} y1={Y(0)} x2={X(x[0])} y2={Y(x[1])} />
        </g>
        {(stage === 0 || stage === 3) && pathB && cB && (
          <>
            {legLabel('lb1', pathB[0], pathB[1], cB[0], 4, 18)}
            {legLabel('lb2', pathB[1], pathB[2], cB[1], 8, -6)}
          </>
        )}
        {(stage === 2 || stage === 3) && pathC && cC && (
          <>
            {legLabel('lc1', pathC[0], pathC[1], cC[0], 4, -8)}
            {legLabel('lc2', pathC[1], pathC[2], cC[1], 8, 14)}
          </>
        )}
        <text className="m09-lab m09-lab-a" x={clamp(X(b1[0]) + 8, 14, W - 14)} y={clamp(Y(b1[1]) - 8, 16, W - 8)}>b₁</text>
        <text className="m09-lab m09-lab-a" x={clamp(X(b2[0]) + 8, 14, W - 14)} y={clamp(Y(b2[1]) - 8, 16, W - 8)}>b₂</text>
        <text className="m09-lab m09-lab-c" x={clamp(X(c1[0]) + 8, 14, W - 14)} y={clamp(Y(c1[1]) + 18, 16, W - 8)}>c₁</text>
        <text className="m09-lab m09-lab-c" x={clamp(X(c2[0]) + 8, 14, W - 14)} y={clamp(Y(c2[1]) + 18, 16, W - 8)}>c₂</text>
        <Handle svgRef={svgRef} cx={X(x[0])} cy={Y(x[1])} tone="a" label="Tip of x" valueText={`x = ${pair(x)}`} onDrag={drag} onNudge={nudge} />
      </svg>
      {follow?.x && (
        <NbFollow nb={follow.nb} name={follow.x} shape={[2]} onValue={(d) => setX([clamp(d[0], -LIM, LIM), clamp(d[1], -LIM, LIM)])} />
      )}
      {follow?.B && (
        <NbFollow
          nb={follow.nb}
          name={follow.B}
          shape={[2, 2]}
          onValue={(d) => {
            setCellB(d.map((v) => clamp(v, -BLIM, BLIM)) as unknown as Mat2)
            setBName('cell')
          }}
        />
      )}
      <Readout live>
        <div className="m09-pre">
          {`stage ${stage}: ${stageText}\n`}
          {`[x]_B = B⁻¹x = ${cB ? pair(cB) : 'B is not a basis'}\n`}
          {`x      = ${pair(x)}   (check B[x]_B = ${cB ? pair(apply(B, cB)) : '-'})\n`}
          {`[x]_C = C⁻¹x = ${cC ? pair(cC) : 'C is not a basis'}\n`}
          {`C⁻¹B  = ${BtoC ? `${f(BtoC[0])} ${f(BtoC[1])} / ${f(BtoC[2])} ${f(BtoC[3])}` : '-'},  applied to [x]_B gives ${cB && BtoC ? pair(apply(BtoC, cB)) : '-'}\n`}
          {`B e₁ = ${pair(e1)} = first column of B`}
        </div>
      </Readout>
    </Widget>
  )
}
