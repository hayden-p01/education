import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep, useUid } from '../../../../components'
import { PRESETS_2, PRESETS_3, matVec, view3, type CollapsePreset, type V3 } from './spaceMath'

const W = 480
const H = 270
const CY = 140
const LX = 120
const RX = 360
const f = (v: number) => fmt(v, 2)
const tup = (v: number[]) => `(${v.map(f).join(', ')})`

export function CollapseExplorer() {
  const uid = useUid()
  const [mode, setMode] = useState<'2' | '3'>('2')
  const [pre2, setPre2] = useState(PRESETS_2[0].value)
  const [pre3, setPre3] = useState(PRESETS_3[0].value)
  const [x0, setX0] = useState<number[]>([1.5, 0.5, 1])
  const [s, setS] = useState(0)
  const [az, setAz] = useState(35)
  const anim = useSweep({ from: -1.5, to: 1.5, steps: 12, value: s, setValue: setS })

  const three = mode === '3'
  const n = three ? 3 : 2
  const P: CollapsePreset = three ? (PRESETS_3.find((p) => p.value === pre3) ?? PRESETS_3[0]) : (PRESETS_2.find((p) => p.value === pre2) ?? PRESETS_2[0])
  const start = x0.slice(0, n)
  const x = start.map((v, i) => v + s * P.null[i])
  const y0 = matVec(P.A, start)
  const y = matVec(P.A, x)

  // scale so that both panels fit
  const inScale = three ? 17 : 34
  const rowMax = Math.max(...P.A.map((r) => r.reduce((a, v) => a + Math.abs(v), 0)))
  const outScale = three ? 15 : Math.min(34, 100 / (rowMax * 2.2))
  const toIn = (v: number[], cx: number): [number, number] => {
    if (three) {
      const [r, u] = view3(v as V3, az)
      return [cx + r * inScale, CY - u * inScale]
    }
    return [cx + v[0] * inScale, CY - v[1] * inScale]
  }
  const toOut = (v: number[], cx: number): [number, number] => {
    if (three) {
      const [r, u] = view3(v as V3, az)
      return [cx + r * outScale, CY - u * outScale]
    }
    return [cx + v[0] * outScale, CY - v[1] * outScale]
  }
  const long = (v: number[], k: number) => v.map((a) => a * k)
  const nullA = toIn(long(P.null, -4), LX)
  const nullB = toIn(long(P.null, 4), LX)
  const cols = P.A[0].map((_, j) => P.A.map((row) => row[j]))
  const colDir = cols.find((c) => Math.hypot(...c) > 1e-9) ?? cols[0]
  const colA = toOut(long(colDir, -4 / Math.hypot(...colDir)), RX)
  const colB = toOut(long(colDir, 4 / Math.hypot(...colDir)), RX)
  // column-space plane (3D): span of the first two independent columns
  const [c1, c2] = (() => {
    if (!three) return [colDir, colDir]
    const a = cols[0]
    const b = cols.find((c) => Math.abs(c[0] * a[1] - c[1] * a[0]) + Math.abs(c[0] * a[2] - c[2] * a[0]) + Math.abs(c[1] * a[2] - c[2] * a[1]) > 1e-9) ?? cols[1]
    return [a, b]
  })()
  const sheet = [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]].map(([p, q]) => toOut(c1.map((v, i) => p * v + q * c2[i]), RX).join(',')).join(' ')
  const pIn0 = toIn(start, LX)
  const pIn = toIn(x, LX)
  const pOut = toOut(y, RX)
  const pOut0 = toOut(y0, RX)
  const ox = toIn(start.map(() => 0), LX)
  const oy = toOut(y.map(() => 0), RX)
  const moved = Math.abs(s) > 1e-9

  return (
    <Widget title="Collapse explorer: slide along the null space" id="m05a-collapse">
      <div className="m05a-top">
        <Select label="Mode" value={mode} options={[{ value: '2', label: '2×2, rank 1' }, { value: '3', label: '3×3, rank 2' }]} onChange={(v) => { setMode(v); setS(0) }} />
        {three ? (
          <Select label="Matrix" value={pre3} options={PRESETS_3.map((p) => ({ value: p.value, label: p.label }))} onChange={(v) => { setPre3(v); setS(0) }} />
        ) : (
          <Select label="Matrix" value={pre2} options={PRESETS_2.map((p) => ({ value: p.value, label: p.label }))} onChange={(v) => { setPre2(v); setS(0) }} />
        )}
        {three && <Slider label="View angle" min={-80} max={80} step={5} value={az} onChange={setAz} unit="deg" />}
      </div>
      <Controls anim={anim} label="Slide along the null line">
        <Slider label="Slide s" min={-1.5} max={1.5} step={0.125} value={s} onChange={setS} />
      </Controls>
      <div className="m05a-sliders">
        {start.map((v, i) => (
          <Slider key={i} label={`x0 entry ${i + 1}`} min={-1.5} max={1.5} step={0.5} value={v} onChange={(nv) => setX0(x0.map((o, k) => (k === i ? nv : o)))} />
        ))}
      </div>
      <svg className="m05a-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Left, the input space with the null line through the origin and the input point sliding along it. Right, the output space with the column space and the single output point.">
        <defs>
          <clipPath id={`${uid}l`}><rect x={2} y={22} width={236} height={H - 24} /></clipPath>
          <clipPath id={`${uid}r`}><rect x={242} y={22} width={236} height={H - 24} /></clipPath>
        </defs>
        <rect x={2} y={22} width={236} height={H - 24} className="m05a-panel" />
        <rect x={242} y={22} width={236} height={H - 24} className="m05a-panel" />
        <text className="t t-b" x={10} y={16}>{`input, R${n === 2 ? '²' : '³'}`}</text>
        <text className="t t-b" x={250} y={16}>{`output, R${n === 2 ? '²' : '³'}`}</text>
        <g clipPath={`url(#${uid}l)`}>
          <line x1={nullA[0]} y1={nullA[1]} x2={nullB[0]} y2={nullB[1]} className="m05a-null" />
          {moved && <line x1={pIn0[0]} y1={pIn0[1]} x2={pIn[0]} y2={pIn[1]} className="m05a-move" />}
          <circle cx={ox[0]} cy={ox[1]} r={3} className="m05a-origin" />
          <circle cx={pIn0[0]} cy={pIn0[1]} r={6} className="m05a-start" />
          <circle cx={pIn[0]} cy={pIn[1]} r={6} className="m05a-in" />
        </g>
        <g clipPath={`url(#${uid}r)`}>
          {three ? <polygon points={sheet} className="m05a-sheet" /> : <line x1={colA[0]} y1={colA[1]} x2={colB[0]} y2={colB[1]} className="m05a-line" />}
          <circle cx={oy[0]} cy={oy[1]} r={3} className="m05a-origin" />
          <circle cx={pOut0[0]} cy={pOut0[1]} r={9} className="m05a-start" />
          <circle cx={pOut[0]} cy={pOut[1]} r={5} className="m05a-out" />
        </g>
        <text className="t m05a-lnull" x={10} y={H - 8}>null line</text>
        <text className="t m05a-lcol" x={250} y={H - 8}>{three ? 'column space' : 'column line'}</text>
      </svg>
      <Readout live>
        <div className="m05a-pre">
          {`x0 = ${tup(start)}, x = x0 + s n = ${tup(x)}\nA x0 = ${tup(y0)}\nA x  = ${tup(y)}\nA n  = ${tup(matVec(P.A, P.null))}  (n is a null vector)\n${moved ? 'x moved, A x did not' : 'slide s away from 0: the input moves, the output stays'}`}
        </div>
      </Readout>
    </Widget>
  )
}
