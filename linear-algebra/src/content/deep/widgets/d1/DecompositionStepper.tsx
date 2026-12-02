import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { D2R, decompose, det3, intrinsics, matMul, matVec, maxAbsDiff, nullVector, projectionMatrix, rodrigues, transpose, type Mat, type V3 } from './cameraMath'

type Given = 'plus' | 'minus' | 'seven'
const GIVEN: { value: Given; label: string }[] = [
  { value: 'plus', label: 'P' },
  { value: 'minus', label: 'minus P (sign flipped)' },
  { value: 'seven', label: '7 P (scale changed)' },
]
const FACTOR: Record<Given, number> = { plus: 1, minus: -1, seven: 7 }
const STAGES = ['P is given', 'Null vector gives C', 'RQ of the left block gives K and R', 't from a triangular solve', 'Rebuild P and compare']

const CW = 58
const CH = 26
const grid = (m: number[][], x0: number, y0: number, dec: number, clsOf: (i: number, j: number) => string, key: string, w = CW) => (
  <g key={key}>
    {m.map((r, i) =>
      r.map((v, j) => {
        const x = x0 + j * w
        const y = y0 + i * CH
        return (
          <g key={`${i}${j}`}>
            <rect className={clsOf(i, j)} x={x} y={y} width={w - 4} height={CH - 4} rx={3} />
            <text className="d1-num" x={x + (w - 4) / 2} y={y + 15} textAnchor="middle">
              {(Math.abs(v) < 0.5 * 10 ** -dec ? 0 : v).toFixed(dec)}
            </text>
          </g>
        )
      }),
    )}
  </g>
)

const f3 = (v: number[], d = 3) => `(${v.map((x) => (Math.abs(x) < 5 * 10 ** -(d + 1) ? 0 : x).toFixed(d)).join(', ')})`
const sci = (x: number) => (x === 0 ? '0' : x.toExponential(1))

/** Build P from sliders, then recover C, K, R and t step by step and read off the residuals. */
export function DecompositionStepper() {
  const [fx, setFx] = useState(800)
  const [fy, setFy] = useState(780)
  const [wx, setWx] = useState(10)
  const [wy, setWy] = useState(-30)
  const [wz, setWz] = useState(5)
  const [tx, setTx] = useState(0.5)
  const [ty, setTy] = useState(-0.2)
  const [tz, setTz] = useState(4)
  const [given, setGiven] = useState<Given>('plus')
  const [frame, setFrame] = useState(0)
  const anim = useSweep({ from: 0, to: 4, steps: 4, value: frame, setValue: (v) => setFrame(Math.round(v)), intervalMs: 1100 })
  const stage = Math.min(4, Math.round(frame))

  const truth = useMemo(() => {
    const K = intrinsics(fx, fy, 320, 240)
    const R = rodrigues([wx * D2R, wy * D2R, wz * D2R])
    const t: V3 = [tx, ty, tz]
    return { K, R, t, P: projectionMatrix(K, R, t) }
  }, [fx, fy, wx, wy, wz, tx, ty, tz])
  const s = FACTOR[given]
  const Pg: Mat = truth.P.map((r) => r.map((v) => v * s))
  const dec = useMemo(() => decompose(Pg), [Pg])
  const Ct = nullVector(Pg)
  const Ctrue = matVec(transpose(truth.R), truth.t).map((v) => -v)
  const Cn = Ct.map((v) => v / Math.hypot(...Ct))

  const left = (_i: number, j: number) => (stage === 2 && j < 3 ? 'd1-cell d1-cell-acc' : stage === 3 && j === 3 ? 'd1-cell d1-cell-heat' : stage === 1 ? 'd1-cell d1-cell-warn' : 'd1-cell')
  const upper = (i: number, j: number) => (j < i ? 'd1-cell d1-cell-zero' : stage === 2 ? 'd1-cell d1-cell-acc' : 'd1-cell')
  const rebuilt = matMul(dec.K, dec.R.map((r, i) => [...r, dec.t[i]])).map((r) => r.map((v) => v * dec.sign * dec.scale))

  let text = ''
  if (stage === 0) text = `P is built from your sliders and then multiplied by ${s}.\nIt has 12 entries and only 11 numbers behind it.\nGoal: recover C, K, R and t from these 12 numbers alone.`
  if (stage === 1)
    text = `null vector (signed minors) = ${f3(Cn, 4)}\nC = first three / fourth = ${f3(dec.C)}\ntrue -Rᵀt = ${f3(Ctrue)}\nmax error ${sci(Math.max(...dec.C.map((v, i) => Math.abs(v - Ctrue[i]))))}   |P C̃| = ${sci(Math.max(...matVec(Pg, Ct).map(Math.abs)) / Math.hypot(...Ct))}`
  if (stage >= 2)
    text = `det of the left block = ${det3(Pg.map((r) => r.slice(0, 3))).toExponential(2)}, so the sign used is ${dec.sign > 0 ? '+' : '-'}\nK33 before dividing = ${dec.scale.toFixed(3)}\nmax|K - true K| = ${sci(maxAbsDiff(dec.K, truth.K))}   max|R - true R| = ${sci(maxAbsDiff(dec.R, truth.R))}\ndet R = ${det3(dec.R).toFixed(6)}   max|RᵀR - I| = ${sci(maxAbsDiff(matMul(transpose(dec.R), dec.R), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]))}`
  if (stage >= 3) text += `\nt = ${f3(dec.t)}   true ${f3(truth.t)}   max error ${sci(Math.max(...dec.t.map((v, i) => Math.abs(v - truth.t[i]))))}`
  if (stage >= 4) text += `\nmax|P - (±K33) K[R|t]| = ${sci(maxAbsDiff(Pg, rebuilt))}   C = -Rᵀt gives ${f3(matVec(transpose(dec.R), dec.t).map((v) => -v))}`

  return (
    <Widget title="Camera decomposition stepper" id="d1-decompose" ref={anim.ref}>
      <Controls anim={anim} label="Recovery steps">
        <Select<Given> label="Given" value={given} options={GIVEN} onChange={setGiven} />
        <div className="d1-grid">
          <Slider label="fx" min={400} max={1200} step={20} value={fx} onChange={setFx} unit="px" />
          <Slider label="fy" min={400} max={1200} step={20} value={fy} onChange={setFy} unit="px" />
          <Slider label="rotation x" min={-60} max={60} step={5} value={wx} onChange={setWx} unit="deg" />
          <Slider label="rotation y" min={-60} max={60} step={5} value={wy} onChange={setWy} unit="deg" />
          <Slider label="rotation z" min={-60} max={60} step={5} value={wz} onChange={setWz} unit="deg" />
          <Slider label="t x" min={-2} max={2} step={0.1} value={tx} onChange={setTx} />
          <Slider label="t y" min={-2} max={2} step={0.1} value={ty} onChange={setTy} />
          <Slider label="t z" min={2} max={8} step={0.1} value={tz} onChange={setTz} />
        </div>
      </Controls>
      <p className="d1-stage">
        Step {stage} of 4: {STAGES[stage]}
      </p>
      <svg className="d1-svg" viewBox="0 0 480 236" role="img" aria-label={`Stage ${stage}: ${STAGES[stage]}. The 3 by 4 matrix P is drawn as a grid; later stages show K, R and t.`}>
        <text className="d1-lab d1-lab-mute" x={8} y={16}>
          P (3 by 4)
        </text>
        {grid(Pg, 8, 22, 1, left, 'P')}
        {stage === 1 && (
          <g>
            <text className="d1-lab d1-lab-mute" x={256} y={16}>
              C̃
            </text>
            {grid(Ct.map((v) => [v / Math.hypot(...Ct)]), 256, 22, 3, () => 'd1-cell d1-cell-warn', 'C')}
            <text className="d1-lab" x={322} y={64}>
              P C̃ = 0
            </text>
          </g>
        )}
        {stage >= 2 && (
          <g>
            <text className="d1-lab d1-lab-mute" x={8} y={128}>
              K (upper triangular)
            </text>
            {grid(dec.K, 8, 134, 1, upper, 'K', 50)}
            <text className="d1-lab" x={162} y={176}>
              ×
            </text>
            <text className="d1-lab d1-lab-mute" x={178} y={128}>
              R (rotation)
            </text>
            {grid(dec.R, 178, 134, 3, () => (stage === 2 ? 'd1-cell d1-cell-acc' : 'd1-cell'), 'R', 50)}
          </g>
        )}
        {stage >= 3 && (
          <g>
            <text className="d1-lab d1-lab-mute" x={352} y={128}>
              t
            </text>
            {grid(dec.t.map((v) => [v]), 352, 134, 2, () => (stage === 3 ? 'd1-cell d1-cell-heat' : 'd1-cell'), 't')}
          </g>
        )}
      </svg>
      <Readout live>
        <div className="d1-pre">{text}</div>
      </Readout>
    </Widget>
  )
}
