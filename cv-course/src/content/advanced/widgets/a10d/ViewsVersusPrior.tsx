import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../../components'
import { grid, posterior, truth } from './gp'

const W = 480
const X0 = 24
const X1 = 468
const H = 250
const MID = 118
const SC = 46 // pixels per unit of scene value
const sx = (x: number) => X0 + (X1 - X0) * x
const sy = (v: number) => MID - SC * Math.max(-2.4, Math.min(2.4, v))

export function ViewsVersusPrior() {
  const [n, setN] = useState(3)
  const [ell, setEll] = useState(0.15)
  const anim = useSweep({ from: 1, to: 8, steps: 7, value: n, setValue: (v) => setN(Math.round(v)) })
  const k = Math.round(n)
  const p = useMemo(() => posterior(k, ell), [k, ell])
  const pts = (a: number[]) => a.map((v, i) => `${sx(grid[i]).toFixed(1)},${sy(v).toFixed(1)}`).join(' ')
  const band = [...p.mean.map((m, i) => `${sx(grid[i]).toFixed(1)},${sy(m + 2 * p.sd[i]).toFixed(1)}`), ...p.mean.map((_, i) => `${sx(grid[grid.length - 1 - i]).toFixed(1)},${sy(p.mean[grid.length - 1 - i] - 2 * p.sd[grid.length - 1 - i]).toFixed(1)}`)].join(' ')
  const avgSd = p.sd.reduce((a, b) => a + b, 0) / p.sd.length
  const maxSd = Math.max(...p.sd)
  return (
    <Widget title="Views versus prior" id="views-versus-prior">
      <div className="a10d">
        <Controls anim={anim} label="Number of views controls">
          <Slider label="observed points (views)" min={1} max={8} step={1} value={k} onChange={setN} />
          <Slider label="prior length scale" min={0.05} max={0.5} step={0.01} value={ell} onChange={setEll} />
        </Controls>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A one-dimensional scene. The band shows plausible scenes given the observed points; three posterior samples fill in the gaps differently.">
          <line className="vp-axis" x1={X0} x2={X1} y1={MID} y2={MID} />
          <polygon className="vp-band" points={band} />
          <polyline className="vp-truth" points={pts(grid.map(truth))} />
          {p.samples.map((s, i) => (
            <polyline key={i} className={`vp-sample vp-s${i}`} points={pts(s)} />
          ))}
          <polyline className="vp-mean" points={pts(p.mean)} />
          {p.obsX.map((x, i) => (
            <circle key={i} className="vp-obs" cx={sx(x)} cy={sy(p.obsY[i])} r={4.5} />
          ))}
          <text className="vp-t" x={X0} y={H - 22}>thick: posterior mean. thin: three samples. shaded: 2 std.</text>
          <text className="vp-t" x={X0} y={H - 6}>dotted: hidden scene. dots: observed points.</text>
        </svg>
        <Readout live>
          views = {k}, length scale = {ell.toFixed(2)}
          <br />
          average uncertainty (std) = {avgSd.toFixed(2)}, largest = {maxSd.toFixed(2)}
        </Readout>
      </div>
    </Widget>
  )
}
