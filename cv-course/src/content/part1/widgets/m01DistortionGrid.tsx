import { useId, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useSweep } from '../../../components'
import { IMG_H, IMG_W, displacementPx, distortionName, gridLines } from './m01camera'

const path = (pts: [number, number][]) => pts.map(([u, v], i) => `${i ? 'L' : 'M'}${u.toFixed(1)} ${v.toFixed(1)}`).join(' ')

export function DistortionGrid() {
  const uid = useId().replace(/:/g, '')
  const [k1, setK1] = useState(-0.2)
  const [k2, setK2] = useState(0)
  const [p1, setP1] = useState(0)
  const [p2, setP2] = useState(0)
  const [ref, setRef] = useState(true)
  const anim = useSweep({ from: -0.4, to: 0.4, steps: 16, value: k1, setValue: setK1, intervalMs: 220 })
  const d = { k1, k2, p1, p2 }
  const lines = gridLines(d, true)
  const straight = gridLines(d, false)
  const name = distortionName(k1, k2)
  const corner = displacementPx(0.64, 0.48, d)
  const edgeMid = displacementPx(0.64, 0, d)
  return (
    <Widget title="Distortion grid" id="distortion-grid" ref={anim.ref}>
      <Controls anim={anim} label="k1 sweep">
        <Toggle label="Show the undistorted grid" checked={ref} onChange={setRef} />
      </Controls>
      <div className="controls" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2px 18px' }}>
        <Slider label="k1" min={-0.4} max={0.4} step={0.02} value={Math.round(k1 * 100) / 100} onChange={setK1} />
        <Slider label="k2" min={-0.3} max={0.3} step={0.02} value={k2} onChange={setK2} />
        <Slider label="p1" min={-0.02} max={0.02} step={0.002} value={p1} onChange={setP1} />
        <Slider label="p2" min={-0.02} max={0.02} step={0.002} value={p2} onChange={setP2} />
      </div>
      <svg viewBox={`0 0 ${IMG_W} ${IMG_H}`} role="img" aria-label={`A grid warped by lens distortion k1 = ${k1.toFixed(2)}, k2 = ${k2.toFixed(2)}: ${name}.`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        <defs>
          <clipPath id={`${uid}c`}>
            <rect x={0} y={0} width={IMG_W} height={IMG_H} />
          </clipPath>
        </defs>
        <rect className="s-panel" x={0} y={0} width={IMG_W} height={IMG_H} />
        <g clipPath={`url(#${uid}c)`}>
          {ref && straight.map((l, i) => <path key={i} className="s-grid s-dash" style={{ stroke: 'var(--line-strong)' }} d={path(l.pts)} />)}
          {lines.map((l, i) => <path key={i} className={l.axis ? 's-lineheat' : 's-lineacc'} style={l.axis ? undefined : { filter: 'none', strokeWidth: 1.5 }} d={path(l.pts)} />)}
        </g>
        <text className="t t-b" x={14} y={28} style={{ fontSize: 18, paintOrder: 'stroke', stroke: 'var(--sunk)', strokeWidth: 5 }}>
          {name}
        </text>
        <text className="t t-s" x={14} y={IMG_H - 12} style={{ fontSize: 14, paintOrder: 'stroke', stroke: 'var(--sunk)', strokeWidth: 5 }}>
          dashed: ideal pinhole grid · solid: after distortion, before K
        </text>
      </svg>
      <Readout live>
        <div>
          (k1, k2, p1, p2) = ({k1.toFixed(2)}, {k2.toFixed(2)}, {p1.toFixed(3)}, {p2.toFixed(3)}) → <b>{name}</b>
          {k1 < -0.005 ? ' (k1 < 0: lines bow outward, like a barrel)' : k1 > 0.005 ? ' (k1 > 0: lines bow inward, corners stretch out)' : ''}
        </div>
        <div>
          shift at the image corner (x, y) = (0.64, 0.48), r² = 0.64: <b>{corner.toFixed(1)} px</b> · at the middle of the right edge: {edgeMid.toFixed(1)} px
        </div>
      </Readout>
    </Widget>
  )
}
