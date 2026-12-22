import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep, useUid, type Notebook } from '../../../../components'
import { apply, columns, det, eig2, inverse, type Mat2, type Vec2 } from '../../../../components/linalg'
import { Legend } from './Legend'
import { NbFollow } from './NbFollow'
import { MAP_OPTIONS, blendedBasis, eigenAngles, mapMatrix, similar, trace, type MapName } from './m09Math'

const W = 420
const K = 34
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const f = (x: number) => fmt(x, 2)
const MLIM = 3 // followed entries of A stay inside this range, so the images stay on the canvas
type Pick = MapName | 'cell'
const rows = (m: Mat2) => `[ ${f(m[0])} ${f(m[1])} ; ${f(m[2])} ${f(m[3])} ]`

export type SameMapProps = {
  /** Notebook and variable name of a 2 by 2 matrix A to follow (optional). */
  follow?: { nb: Notebook; name: string }
}

/** One map, many matrices: move the basis and watch M = B^-1 A B change while det and trace stay. */
export function SameMap({ follow }: SameMapProps = {}) {
  const uid = useUid()
  const [mapName, setMapName] = useState<Pick>('stretch')
  const [cellA, setCellA] = useState<Mat2>([2, 1, 1, 2])
  const [s, setS] = useState(0)
  const [tilt, setTilt] = useState(0)
  const anim = useSweep({ from: 0, to: 1, steps: 10, value: s, setValue: setS })

  const A = mapName === 'cell' ? cellA : mapMatrix(mapName)
  const mapOptions: { value: Pick; label: string }[] = follow ? [...MAP_OPTIONS, { value: 'cell', label: 'Your A (from the cell)' }] : MAP_OPTIONS
  const B = blendedBasis(A, s, tilt)
  const M = similar(A, B)
  const hasEigen = eigenAngles(A) !== null
  const [b1, b2] = columns(B)
  const X = (v: number) => W / 2 + v * K
  const Y = (v: number) => W / 2 - v * K
  const Ab1 = apply(A, b1)
  const Ab2 = apply(A, b2)

  const circle = (m: Mat2): string => {
    const pts: string[] = []
    for (let i = 0; i <= 72; i++) {
      const t = (2 * Math.PI * i) / 72
      const p = apply(m, [Math.cos(t), Math.sin(t)])
      pts.push(`${X(p[0])},${Y(p[1])}`)
    }
    return pts.join(' ')
  }
  const inv = inverse(B)
  const grid: React.ReactNode[] = []
  const n = 10
  for (let i = -n; i <= n; i++) {
    grid.push(<line key={`a${i}`} className="m09-gb" x1={X(i * b1[0] - n * b2[0])} y1={Y(i * b1[1] - n * b2[1])} x2={X(i * b1[0] + n * b2[0])} y2={Y(i * b1[1] + n * b2[1])} />)
    grid.push(<line key={`b${i}`} className="m09-gb" x1={X(i * b2[0] - n * b1[0])} y1={Y(i * b2[1] - n * b1[1])} x2={X(i * b2[0] + n * b1[0])} y2={Y(i * b2[1] + n * b1[1])} />)
  }
  const ev = eig2(A)
  const label = (v: Vec2, text: string, cls: string, dy: number) => (
    <text className={`m09-lab ${cls}`} x={clamp(X(v[0]) + 8, 14, W - 14)} y={clamp(Y(v[1]) + dy, 16, W - 8)}>
      {text}
    </text>
  )
  const note = !hasEigen ? (ev.kind === 'complex' ? 'no real direction survives: no real basis makes this map diagonal' : 'only one direction survives: no basis makes this map diagonal') : Math.abs(s - 1) < 1e-9 && tilt === 0 ? 'the aligned basis: M is diagonal' : 'not aligned: M has off-diagonal entries'

  return (
    <Widget title="One map, many matrices" id="m09-same-map" ref={anim.ref}>
      <Controls anim={anim} label="Move the basis toward the aligned basis">
        <Select<Pick> label="Map" value={mapName} options={mapOptions} onChange={setMapName} />
        <Slider label="Basis: standard to aligned" min={0} max={1} step={0.1} value={s} onChange={setS} />
        <Slider label="Extra tilt of the basis" min={-45} max={45} step={5} value={tilt} onChange={setTilt} unit="deg" />
      </Controls>
      <Legend
        items={[
          { c: 'a', text: 'the basis b₁, b₂ and its grid' },
          { c: 'c', text: 'where the map sends them: Ab₁, Ab₂' },
          { c: 'n', text: 'unit circle before the map', dashed: true },
          { c: 'c', text: 'unit circle after the map' },
        ]}
      />
      <svg className="m09-svg" viewBox={`0 0 ${W} ${W}`} role="img" aria-label={`The map A = ${rows(A)} acts on the unit circle, giving an ellipse. The basis b1 = (${f(b1[0])}, ${f(b1[1])}), b2 = (${f(b2[0])}, ${f(b2[1])}) is drawn with its grid and the images A b1 and A b2. In this basis the matrix is M = ${M ? rows(M) : 'undefined'}.`}>
        <defs>
          <clipPath id={`${uid}clip`}>
            <rect x={0} y={0} width={W} height={W} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${uid}clip)`}>
          <line className="m09-axis" x1={0} y1={W / 2} x2={W} y2={W / 2} />
          <line className="m09-axis" x1={W / 2} y1={0} x2={W / 2} y2={W} />
          {grid}
          <polyline className="m09-circle" points={circle([1, 0, 0, 1])} />
          <polyline className="m09-ellipse" points={circle(A)} />
          <line className="m09-arrow m09-arrow-c" x1={X(0)} y1={Y(0)} x2={X(Ab1[0])} y2={Y(Ab1[1])} />
          <line className="m09-arrow m09-arrow-c" x1={X(0)} y1={Y(0)} x2={X(Ab2[0])} y2={Y(Ab2[1])} />
          <line className="m09-arrow m09-arrow-a" x1={X(0)} y1={Y(0)} x2={X(b1[0])} y2={Y(b1[1])} />
          <line className="m09-arrow m09-arrow-a" x1={X(0)} y1={Y(0)} x2={X(b2[0])} y2={Y(b2[1])} />
        </g>
        {label(b1, 'b₁', 'm09-lab-a', -8)}
        {label(b2, 'b₂', 'm09-lab-a', -8)}
        {label(Ab1, 'Ab₁', 'm09-lab-c', 18)}
        {label(Ab2, 'Ab₂', 'm09-lab-c', 18)}
      </svg>
      {follow && (
        <NbFollow
          nb={follow.nb}
          name={follow.name}
          shape={[2, 2]}
          onValue={(d) => {
            setCellA(d.map((v) => Math.min(MLIM, Math.max(-MLIM, v))) as unknown as Mat2)
            setMapName('cell')
          }}
        />
      )}
      <Readout live>
        <div className="m09-pre">
          {`A (standard basis) = ${rows(A)}\n`}
          {`B = ${rows(B)}\n`}
          {`M = B⁻¹AB = ${M ? rows(M) : 'B is not a basis'}\n`}
          {`det: A ${f(det(A))}, M ${M ? f(det(M)) : '-'}   trace: A ${f(trace(A))}, M ${M ? f(trace(M)) : '-'}\n`}
          {`in B-coordinates, b₁ lands on ${inv ? `(${f(apply(inv, Ab1)[0])}, ${f(apply(inv, Ab1)[1])})` : '-'}: ${note}`}
        </div>
      </Readout>
    </Widget>
  )
}
