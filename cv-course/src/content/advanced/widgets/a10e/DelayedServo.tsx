import { useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep, useUid } from '../../../../components'
import { kappaMax, overshoot, simulate, spectralRadius } from './servo'
import '../../styles/a10e.css'

const W = 480
const H = 230
const X0 = 34
const X1 = 470
const T = 60
const YTOP = 14
const YBOT = 170
const YMIN = -0.5
const YMAX = 2.5
const px = (t: number) => X0 + ((X1 - X0) * t) / T
const py = (v: number) => YBOT - ((YBOT - YTOP) * (Math.min(YMAX, Math.max(YMIN, v)) - YMIN)) / (YMAX - YMIN)

export function DelayedServo() {
  const [kappa, setKappa] = useState(0.3)
  const [d, setD] = useState(3)
  const uid = useUid()
  const anim = useSweep({ from: 0.05, to: 1.2, steps: 23, value: kappa, setValue: setKappa })
  const x = simulate(kappa, d, T)
  const kmax = kappaMax(d)
  const rho = spectralRadius(kappa, d)
  const stable = rho < 1
  const pts = x.map((v, t) => `${px(t).toFixed(1)},${py(v).toFixed(1)}`).join(' ')
  const gx = (k: number) => X0 + ((X1 - X0) * Math.min(k, 1.3)) / 1.3
  const delayMs = ((d / 30) * 1000).toFixed(0)
  return (
    <Widget title="Delayed visual servoing" id="delayed-servo">
      <div className="a10e">
        <Controls anim={anim} label="Gain sweep controls">
          <Slider label="gain per frame" min={0.05} max={1.2} step={0.01} value={kappa} onChange={setKappa} />
          <Slider label="image delay d" min={0} max={8} step={1} value={d} onChange={setD} unit="frames" />
        </Controls>
        <svg className="e-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Position of a controlled camera head over 60 frames after a target jump, with the stability bound on a gain gauge below">
          <defs>
            <clipPath id={`${uid}clip`}>
              <rect x={X0} y={YTOP} width={X1 - X0} height={YBOT - YTOP} />
            </clipPath>
          </defs>
          <line className="e-axis" x1={X0} x2={X0} y1={YTOP} y2={YBOT} />
          <line className="e-axis" x1={X0} x2={X1} y1={py(0)} y2={py(0)} />
          <line className="e-target" x1={X0} x2={X1} y1={py(1)} y2={py(1)} />
          <text className="e-t" x={X0 + 4} y={py(1) - 4}>target</text>
          <g clipPath={`url(#${uid}clip)`}>
            <polyline className={stable ? 'e-trace' : 'e-trace-bad'} points={pts} />
          </g>
          <text className="e-t" x={X1} y={YBOT + 14} textAnchor="end">frames 0 to {T}</text>
          <line className="e-axis" x1={X0} x2={X1} y1={206} y2={206} />
          <rect x={gx(kmax)} y={196} width={X1 - gx(kmax)} height={20} className="e-obst" />
          <line className="e-mark" x1={gx(kmax)} x2={gx(kmax)} y1={192} y2={220} />
          <circle className={stable ? 'e-dot' : 'e-dot-bad'} cx={gx(kappa)} cy={206} r={5} />
          <text className="e-t" x={X0} y={226}>0</text>
          <text className="e-t" x={gx(kmax)} y={190} textAnchor="middle">bound</text>
          <text className="e-t" x={X1} y={226} textAnchor="end">1.3</text>
        </svg>
        <p className="e-cap">
          The camera shows the head where it was d frames ago. The curve is the head position after the target jumps from 0 to 1 (clipped at the frame). The gauge shows the gain against the largest stable gain; the shaded region is unstable.
        </p>
        <Readout live>
          gain = {kappa.toFixed(2)}, delay = {d} frames ({delayMs} ms at 30 fps)
          <br />
          largest stable gain = {kmax.toFixed(3)}; root radius = {rho.toFixed(3)}
          <br />
          <span className={stable ? 'e-good' : 'e-bad'}>{stable ? 'stable: settles on the target' : 'unstable: oscillation grows'}</span>
          {stable ? `, overshoot ${(100 * overshoot(x)).toFixed(0)} percent` : ''}
        </Readout>
      </div>
    </Widget>
  )
}
