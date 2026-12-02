import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { Exp, add3, det3, eulerGain, fro, mul3, orthErr, rotZ, scale3, transpose3, I3, type M3 } from './so3'

type Mode = 'average' | 'euler'
const W = 440
const H = 250
const D2R = Math.PI / 180

/** Panel 1: the xy block of three matrices acting on the unit square. */
function Square({ M, cls, dash }: { M: M3; cls: string; dash?: boolean }) {
  const k = 62
  const cx = 220
  const cy = 128
  const pts = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ].map(([x, y]) => [cx + k * (M[0] * x + M[1] * y), cy - k * (M[3] * x + M[4] * y)])
  return <polygon className={cls} points={pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')} strokeDasharray={dash ? '5 4' : undefined} />
}

function EulerPlot({ pitch, yaw, roll }: { pitch: number; yaw: number; roll: number }) {
  const x0 = 56
  const x1 = 420
  const y0 = 210
  const y1 = 30
  const px = (p: number) => x0 + ((x1 - x0) * p) / 90
  const py = (g: number) => y0 - ((y0 - y1) * Math.log10(Math.max(1, g))) / 3
  const curve = useMemo(() => {
    const out: string[] = []
    for (let p = 0; p <= 89.9; p += 1.5) out.push(`${px(p).toFixed(1)},${py(eulerGain(yaw, p * D2R, roll)).toFixed(1)}`)
    out.push(`${px(89.9).toFixed(1)},${py(eulerGain(yaw, 89.9 * D2R, roll)).toFixed(1)}`)
    return out.join(' ')
  }, [yaw, roll])
  const g = eulerGain(yaw, pitch * D2R, roll)
  return (
    <>
      {[1, 10, 100, 1000].map((v) => (
        <g key={v}>
          <line className="a6-grid" x1={x0} x2={x1} y1={py(v)} y2={py(v)} />
          <text className="t t-s a6-tick" x={x0 - 6} y={py(v) + 4} textAnchor="end">
            {v}
          </text>
        </g>
      ))}
      {[0, 30, 60, 90].map((p) => (
        <text key={p} className="t t-s a6-tick" x={px(p)} y={y0 + 18} textAnchor="middle">
          {p}°
        </text>
      ))}
      <polyline className="a6-curve" points={curve} />
      <line className="a6-mark" x1={px(pitch)} x2={px(pitch)} y1={y1} y2={y0} />
      <circle className="a6-dot" cx={px(pitch)} cy={py(g)} r={5} />
      <text className="t t-s a6-ax" x={x0 + 4} y={y1 - 10}>
        Euler change per degree of real turn
      </text>
      <text className="t t-s a6-ax" x={x1} y={y0 + 34} textAnchor="end">
        pitch
      </text>
    </>
  )
}

export function AddRotations() {
  const [mode, setMode] = useState<Mode>('average')
  const [a, setA] = useState(90)
  const [b, setB] = useState(-90)
  const [pitch, setPitch] = useState(40)

  const sweepB = useSweep({ from: -180, to: 180, steps: 24, value: b, setValue: setB })
  const sweepP = useSweep({ from: 0, to: 89.9, steps: 24, value: pitch, setValue: setPitch })
  const anim = mode === 'average' ? sweepB : sweepP

  const R1 = rotZ(a * D2R)
  const R2 = rotZ(b * D2R)
  const mean = scale3(add3(R1, R2), 0.5)
  const prod = mul3(R1, R2)
  const sumM = add3(R1, R2)
  const meanErr = fro(add3(mul3(transpose3(mean), mean), scale3(I3, -1)))
  const gain = eulerGain(30 * D2R, pitch * D2R, 20 * D2R)
  const aria =
    mode === 'average'
      ? `Unit square under the rotations by ${a} and ${b} degrees about z, their entrywise average, and their product.`
      : `Euler-angle change needed for one degree of real rotation, as a function of pitch. At pitch ${pitch.toFixed(1)} degrees it is ${gain.toFixed(1)}.`

  return (
    <Widget title="Add two rotations, then try Euler angles" id="a6-add">
      <Controls anim={anim}>
        <Select
          label="Mode"
          value={mode}
          options={[
            { value: 'average', label: 'Average two rotations' },
            { value: 'euler', label: 'Euler angles near gimbal lock' },
          ]}
          onChange={setMode}
        />
        {mode === 'average' ? (
          <>
            <Slider label="R₁ angle about z" min={-180} max={180} step={5} value={a} onChange={setA} unit="°" />
            <Slider label="R₂ angle about z" min={-180} max={180} step={5} value={b} onChange={setB} unit="°" />
          </>
        ) : (
          <Slider label="Pitch" min={0} max={89.9} step={0.1} value={pitch} onChange={setPitch} unit="°" />
        )}
      </Controls>
      <svg className="a6-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria}>
        {mode === 'average' ? (
          <>
            <line className="a6-axis" x1={20} x2={W - 20} y1={128} y2={128} />
            <line className="a6-axis" x1={220} x2={220} y1={14} y2={H - 14} />
            <Square M={prod} cls="a6-sq a6-sq-prod" dash />
            <Square M={mean} cls="a6-sq a6-sq-mean" />
            <text className="t t-s a6-lab-mean" x={14} y={22}>
              filled: (R₁ + R₂)/2
            </text>
            <text className="t t-s a6-lab-prod" x={14} y={42}>
              dashed: R₁R₂
            </text>
          </>
        ) : (
          <EulerPlot pitch={pitch} yaw={30} roll={20} />
        )}
      </svg>
      <Readout live>
        {mode === 'average' ? (
          <>
            <div>‖(R₁+R₂)/2 ᵀ (R₁+R₂)/2 − I‖ = {meanErr.toExponential(2)}, det = {det3(mean).toFixed(3)}</div>
            <div>R₁R₂: orthogonality error {orthErr(prod).toExponential(1)}, det = {det3(prod).toFixed(3)}</div>
            <div>det(R₁ + R₂) = {det3(sumM).toFixed(3)} {Math.abs(det3(sumM)) < 1e-9 ? '(singular: a whole direction is flattened)' : ''}</div>
            <div>Exp check: R₁R₂ = Exp(({a + b}°) ẑ): {fro(add3(prod, scale3(Exp([0, 0, (a + b) * D2R]), -1))).toExponential(1)}</div>
          </>
        ) : (
          <>
            <div>pitch = {pitch.toFixed(1)}° (yaw 30°, roll 20°)</div>
            <div>a 1° turn of the phone changes an Euler angle by up to {gain.toFixed(1)}°</div>
            <div>1 / cos(pitch) = {(1 / Math.cos(pitch * D2R)).toFixed(1)}</div>
          </>
        )}
      </Readout>
    </Widget>
  )
}
