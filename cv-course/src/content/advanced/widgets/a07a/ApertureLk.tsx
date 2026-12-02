import { useId, useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { SQ0, SQ1, clipLine, lucasKanade } from './flow'

const SC = 3.125 // px per image unit (64 units -> 200 px)
const LX = 6
const LY = 6
const PCX = 330 // centre of the (u, v) plane
const PCY = 106
const PR = 4 // plane shows [-4, 4]
const PS = 25 // px per unit in the plane

type Preset = 'corner' | 'edge' | 'flat' | 'custom'
const POS: Record<Exclude<Preset, 'custom'>, [number, number]> = { corner: [20, 20], edge: [32, 20], flat: [32, 32] }

export function ApertureLk() {
  const clip = useId()
  const [wx, setWx] = useState(20)
  const [wy, setWy] = useState(20)
  const [half, setHalf] = useState(3)
  const [speed, setSpeed] = useState(1.5)
  const [angle, setAngle] = useState(30)
  const [preset, setPreset] = useState<Preset>('corner')
  const setX = (v: number) => {
    setWx(v)
    setPreset('custom')
  }
  const anim = useSweep({ from: 8, to: 56, steps: 12, value: wx, setValue: setX })
  const u = speed * Math.cos((angle * Math.PI) / 180)
  const v = speed * Math.sin((angle * Math.PI) / 180)
  const res = useMemo(() => lucasKanade(wx, wy, half, u, v), [wx, wy, half, u, v])
  const segs = useMemo(() => res.lines.map((l) => clipLine(l, PR)).filter((s): s is [number, number, number, number] => s !== null), [res])
  const px = (a: number) => PCX + a * PS
  const py = (b: number) => PCY + b * PS
  const win = (2 * half + 1) * SC
  const note =
    res.kind === 'corner'
      ? 'both eigenvalues are large: the lines cross at one point'
      : res.kind === 'edge'
        ? 'one eigenvalue is near zero: the lines are parallel, motion along the edge is invisible'
        : 'both eigenvalues are near zero: no gradient, no information'
  return (
    <Widget title="Aperture problem and Lucas-Kanade" id="aperture-lk">
      <div className="flw">
        <Controls anim={anim} label="Window sweep controls">
          <Select<Preset>
            label="window at"
            value={preset}
            options={[
              { value: 'corner', label: 'corner' },
              { value: 'edge', label: 'edge' },
              { value: 'flat', label: 'flat interior' },
              { value: 'custom', label: 'custom' },
            ]}
            onChange={(p) => {
              setPreset(p)
              if (p !== 'custom') {
                setWx(POS[p][0])
                setWy(POS[p][1])
              }
            }}
          />
          <Slider label="window x" min={8} max={56} step={1} value={wx} onChange={setX} unit="px" />
          <Slider
            label="window y"
            min={8}
            max={56}
            step={1}
            value={wy}
            onChange={(y) => {
              setWy(y)
              setPreset('custom')
            }}
            unit="px"
          />
          <Slider label="window half-size" min={1} max={6} step={1} value={half} onChange={setHalf} unit="px" />
          <Slider label="true speed" min={0} max={6} step={0.25} value={speed} onChange={setSpeed} unit="px/frame" />
          <Slider label="true direction" min={0} max={360} step={5} value={angle} onChange={setAngle} unit="deg" />
        </Controls>
        <svg viewBox="0 0 440 212" role="img" aria-label="Left: a bright square moving between frames with a square window on it. Right: the plane of possible flow vectors with one constraint line per window pixel, the true flow and the Lucas-Kanade estimate.">
          <defs>
            <clipPath id={clip}>
              <rect x={PCX - PR * PS} y={PCY - PR * PS} width={2 * PR * PS} height={2 * PR * PS} />
            </clipPath>
          </defs>
          <rect className="flw-bg" x={LX} y={LY} width={200} height={200} />
          <rect className="flw-sq" x={LX + SQ0 * SC} y={LY + SQ0 * SC} width={(SQ1 - SQ0) * SC} height={(SQ1 - SQ0) * SC} />
          <rect className="flw-ghost" x={LX + (SQ0 + u) * SC} y={LY + (SQ0 + v) * SC} width={(SQ1 - SQ0) * SC} height={(SQ1 - SQ0) * SC} />
          <rect className="flw-win" x={LX + wx * SC - win / 2} y={LY + wy * SC - win / 2} width={win} height={win} />
          <text className="flw-t" x={LX + 4} y={LY + 14}>frame 1 (dashed: frame 2)</text>
          <rect className="flw-bg" x={PCX - PR * PS} y={PCY - PR * PS} width={2 * PR * PS} height={2 * PR * PS} />
          <line className="flw-axis" x1={px(-PR)} x2={px(PR)} y1={py(0)} y2={py(0)} />
          <line className="flw-axis" x1={px(0)} x2={px(0)} y1={py(-PR)} y2={py(PR)} />
          <g clipPath={`url(#${clip})`}>
            {segs.map((s, i) => (
              <line key={i} className="flw-line" x1={px(s[0])} y1={py(s[1])} x2={px(s[2])} y2={py(s[3])} />
            ))}
          </g>
          <path className="flw-true" d={`M${px(u) - 6},${py(v) - 6} l12,12 m-12,0 l12,-12`} />
          <circle className="flw-lk" cx={px(res.flow[0])} cy={py(res.flow[1])} r={6} />
          <text className="flw-t" x={PCX + PR * PS - 4} y={PCY - 6} textAnchor="end">u</text>
          <text className="flw-t" x={PCX + 6} y={PCY + PR * PS - 4}>v</text>
          <text className="flw-t" x={PCX - PR * PS + 4} y={PCY - PR * PS + 14}>x true, o estimate</text>
        </svg>
        <Readout live>
          window ({wx}, {wy}), {2 * half + 1} x {2 * half + 1} px: <b>{res.kind}</b>, {res.lines.length} constraint lines
          <br />
          eigenvalues of the structure tensor: {res.lambda1.toFixed(3)} and {res.lambda2.toFixed(3)}
          <br />
          true flow ({u.toFixed(2)}, {v.toFixed(2)}), Lucas-Kanade ({res.flow[0].toFixed(2)}, {res.flow[1].toFixed(2)}), error {res.error.toFixed(2)} px
          <br />
          {note}
        </Readout>
      </div>
    </Widget>
  )
}
