import { useMemo, useRef, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, epiline, useSweep, useUid, type Vec2, type Vec3 } from '../../../components'
import { DEFAULT_CAM2, VIEW_H, VIEW_W, clipLine, distToLine, epilineFrom2, makeScene, residual, twoView } from './m03Epipolar'
import { fmtMat, svgPoint } from './m02Util'

const OX1 = 10
const OX2 = 350
const OY = 22

/** Draw an epipole as a cross when inside the view, else an arrow on the border pointing toward it. */
function Epipole({ e, label, cls }: { e: Vec2 | null; label: string; cls: string }) {
  if (!e) return <text className="t t-s" x={VIEW_W - 6} y={VIEW_H - 8} textAnchor="end">{label} at infinity</text>
  const inside = e[0] >= 0 && e[0] <= VIEW_W && e[1] >= 0 && e[1] <= VIEW_H
  if (inside)
    return (
      <g>
        <path className={cls} d={`M${e[0] - 6},${e[1]} h12 M${e[0]},${e[1] - 6} v12`} />
        <text className="t t-s" x={e[0] + 8} y={e[1] - 6}>{label}</text>
      </g>
    )
  const cx = VIEW_W / 2
  const cy = VIEW_H / 2
  const dx = e[0] - cx
  const dy = e[1] - cy
  const s = Math.min((cx - 14) / Math.abs(dx || 1e-9), (cy - 14) / Math.abs(dy || 1e-9))
  const px = cx + dx * s
  const py = cy + dy * s
  const a = Math.atan2(dy, dx)
  const tri = [[0, 0], [-10, -5], [-10, 5]].map(([x, y]) => `${(px + x * Math.cos(a) - y * Math.sin(a)).toFixed(1)},${(py + x * Math.sin(a) + y * Math.cos(a)).toFixed(1)}`).join(' ')
  const anchor = px > cx ? 'end' : 'start'
  return (
    <g>
      <polygon className={cls} points={tri} />
      <text className="t t-s" x={px + (px > cx ? -12 : 12)} y={py + (py > cy ? -8 : 14)} textAnchor={anchor}>{label}</text>
    </g>
  )
}

export function EpipolarExplorer() {
  const uid = useUid()
  const points = useMemo(() => makeScene(), [])
  const [tx, setTx] = useState(DEFAULT_CAM2.tx)
  const [tz, setTz] = useState(DEFAULT_CAM2.tz)
  const [yaw, setYaw] = useState(DEFAULT_CAM2.yawDeg)
  const [sel, setSel] = useState(3)
  const [off, setOff] = useState(0)
  const [all, setAll] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)
  const anim = useSweep({ from: -20, to: 20, steps: 20, value: yaw, setValue: setYaw, intervalMs: 150 })

  const tv = useMemo(() => twoView(points, { tx, tz, yawDeg: yaw }), [points, tx, tz, yaw])
  const vis = points.map((_, i) => tv.x1[i].z > 0 && tv.x2[i].z > 0)
  const idx = vis[sel] ? sel : vis.findIndex(Boolean)
  const a = idx >= 0 ? tv.x1[idx] : null
  const b = idx >= 0 ? tv.x2[idx] : null
  const x1: Vec2 | null = a ? [a.u, a.v] : null
  const x2m: Vec2 | null = b ? [b.u, b.v] : null
  const x2: Vec2 | null = x2m ? [x2m[0], x2m[1] + off] : null
  const l2: Vec3 | null = x1 ? epiline(tv.F, x1) : null
  const l1: Vec3 | null = x2 ? epilineFrom2(tv.F, x2) : null
  const seg2 = l2 ? clipLine(l2, VIEW_W, VIEW_H) : null
  const seg1 = l1 ? clipLine(l1, VIEW_W, VIEW_H) : null

  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const [x, y] = svgPoint(e, e.currentTarget, 680, 270)
    const u = x - OX1
    const v = y - OY
    if (u < -10 || u > VIEW_W + 10 || v < -10 || v > VIEW_H + 10) return
    let best = -1
    let bd = Infinity
    tv.x1.forEach((p, i) => {
      if (!vis[i]) return
      const d = Math.hypot(p.u - u, p.v - v)
      if (d < bd) { bd = d; best = i }
    })
    if (best >= 0) setSel(best)
  }

  const f = (x: number, d = 3) => (Math.abs(x) < 5e-10 ? 0 : x).toFixed(d)
  const res = x1 && x2 ? residual(tv.Fn, x1, x2) : 0
  const dist = l2 && x2 ? distToLine(l2, x2) : 0

  return (
    <Widget title="Epipolar explorer" id="epipolar-explorer" ref={anim.ref}>
      <Controls anim={anim} speeds={[1, 2, 4]} label="Yaw sweep controls">
        <Slider label="Yaw" min={-20} max={20} step={1} value={yaw} onChange={setYaw} unit="deg" />
        <Slider label="tx" min={-1.2} max={1.2} step={0.05} value={tx} onChange={setTx} unit="m" />
        <Slider label="tz" min={-1.5} max={1.5} step={0.05} value={tz} onChange={setTz} unit="m" />
      </Controls>
      <div className="controls">
        <Select label="Point" value={idx < 0 ? 0 : idx} onChange={setSel} options={points.map((_, i) => ({ value: i, label: `#${i}` }))} />
        <Slider label="Shift x2 by" min={0} max={12} step={1} value={off} onChange={setOff} unit="px" />
        <Toggle label="All epipolar lines" checked={all} onChange={setAll} />
      </div>
      <div className="fig-scroll wide">
        <svg
          ref={svgRef}
          viewBox="0 0 680 270"
          role="img"
          aria-label="Two camera views of a small 3D point set. Selecting a point in view 1 draws its epipolar line in view 2, which passes through the matching point. The epipoles are marked."
          style={{ width: '100%', minWidth: 680, display: 'block' }}
          onPointerDown={onDown}
        >
          <defs>
            <clipPath id={`${uid}v`}><rect x={0} y={0} width={VIEW_W} height={VIEW_H} /></clipPath>
          </defs>
          <text className="t t-s" x={OX1} y={14}>view 1: camera K [I | 0] (tap a point)</text>
          <text className="t t-s" x={OX2} y={14}>view 2: camera K [R | t], yaw {yaw.toFixed(0)} deg</text>
          <g transform={`translate(${OX1},${OY})`}>
            <rect className="s-panel" x={0} y={0} width={VIEW_W} height={VIEW_H} />
            <g clipPath={`url(#${uid}v)`}>
              {seg1 && <line className="s-lineheat s-dash" x1={seg1[0][0]} y1={seg1[0][1]} x2={seg1[1][0]} y2={seg1[1][1]} />}
              {tv.x1.map((p, i) => vis[i] && <circle key={i} cx={p.u} cy={p.v} r={i === idx ? 6 : 3.4} className={i === idx ? 's-accf' : 's-waste'} />)}
            </g>
            <Epipole e={tv.e1} label="e1" cls="s-lineheat" />
          </g>
          <g transform={`translate(${OX2},${OY})`}>
            <rect className="s-panel" x={0} y={0} width={VIEW_W} height={VIEW_H} />
            <g clipPath={`url(#${uid}v)`}>
              {all && tv.x1.map((p, i) => {
                if (!vis[i] || i === idx) return null
                const s = clipLine(epiline(tv.F, [p.u, p.v]), VIEW_W, VIEW_H)
                return s ? <line key={i} className="s-grid" x1={s[0][0]} y1={s[0][1]} x2={s[1][0]} y2={s[1][1]} /> : null
              })}
              {seg2 && <line className="s-lineacc" x1={seg2[0][0]} y1={seg2[0][1]} x2={seg2[1][0]} y2={seg2[1][1]} />}
              {tv.x2.map((p, i) => vis[i] && <circle key={i} cx={p.u} cy={p.v} r={i === idx ? 3.4 : 3.4} className="s-waste" />)}
              {x2 && <circle cx={x2[0]} cy={x2[1]} r={6} className="s-none s-lineheat" />}
            </g>
            <Epipole e={tv.e2} label="e2" cls="s-lineheat" />
          </g>
        </svg>
      </div>
      <Readout live>
        <div style={{ whiteSpace: 'pre', overflowX: 'auto' }}>
          {`X2 = R X1 + t,  t = (${f(tx, 2)}, 0, ${f(tz, 2)})   C2 = -R^T t = (${tv.C2.map((x) => f(x, 2)).join(', ')})\n`}
          {`F = K^-T [t]x R K^-1, scaled to |F| = 1\n${fmtMat(tv.Fn, 4)}\n`}
          {x1 && x2 && l2 ? `x1 = (${f(x1[0], 1)}, ${f(x1[1], 1)})   x2 = (${f(x2[0], 1)}, ${f(x2[1], 1)})\nl2 = F x1 = (${f(l2[0], 3)}) u + (${f(l2[1], 3)}) v + (${f(l2[2], 1)}) = 0\nx2^T F x1 = ${Math.abs(res) < 1e-10 ? res.toExponential(1) : f(res, 4)}   distance of x2 to l2 = ${f(dist, 2)} px\n` : 'no visible point: move the camera\n'}
          {`e1 = ${tv.e1 ? `(${f(tv.e1[0], 0)}, ${f(tv.e1[1], 0)})` : 'at infinity'}   e2 = ${tv.e2 ? `(${f(tv.e2[0], 0)}, ${f(tv.e2[1], 0)})` : 'at infinity'}`}
        </div>
      </Readout>
    </Widget>
  )
}
