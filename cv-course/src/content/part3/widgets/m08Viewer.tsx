import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, useSweep } from '../../../components'
import { S0, T0, TRUE_FX, BOX_EDGE, alignScaleShift, anchorPixels, boxEdgeEstimate, buildScene, cloudWorld, medianAbsDepthError, orbitProject, relativeDepth, orbitPose, SPHERE, BOX_CENTER } from './m08depth'
import { makeK, project } from '../../../components/geom'

const FOCAL = 400
const FILL = ['', 'var(--muted)', 'var(--heat)', 'var(--accent)']

export function DepthCloudViewer() {
  const scene = useMemo(() => buildScene(), [])
  const rel = useMemo(() => relativeDepth(scene), [scene])
  const [s, setS] = useState(1.2)
  const [t, setT] = useState(0)
  const [fx, setFx] = useState(40)
  const [az, setAz] = useState(40)
  const anim = useSweep({ from: -180, to: 180, steps: 72, value: az, setValue: setAz, intervalMs: 90 })

  const pts = useMemo(() => cloudWorld(scene, rel, s, t, fx), [scene, rel, s, t, fx])
  const proj = useMemo(() => orbitProject(pts, az, FOCAL, 240, 150), [pts, az])
  // one path per (object, size bucket) instead of thousands of circles: much cheaper to render
  const dotPaths = useMemo(() => {
    const buckets = new Map<string, { key: string; id: number; w: number; d: string }>()
    for (const q of proj) {
      const id = pts[q.i].id
      const w = Math.min(4.2, Math.max(1.6, Math.round((20 / q.z) * 2) / 2))
      const key = `${id}-${w}`
      const b = buckets.get(key) ?? { key, id, w, d: '' }
      b.d += `M${q.u.toFixed(1)} ${q.v.toFixed(1)}h0`
      buckets.set(key, b)
    }
    return [...buckets.values()].sort((a, b) => a.id - b.id || a.w - b.w)
  }, [proj, pts])
  const edge = useMemo(() => boxEdgeEstimate(scene, rel, s, t, fx), [scene, rel, s, t, fx])
  const err = useMemo(() => medianAbsDepthError(scene, rel, s, t), [scene, rel, s, t])

  // truth overlay: floor outline rectangle and the box wireframe, drawn with the same orbit camera
  const { R, t: tv } = orbitPose(az)
  const K = makeK(FOCAL, FOCAL, 240, 150)
  const P = (X: number, Y: number, Z: number) => project(K, R, tv, [X, Y, Z])
  const poly = (pp: number[][]) => pp.map((p) => P(p[0], p[1], p[2])).filter((q) => q.z > 0.1).map((q) => `${q.u.toFixed(1)},${q.v.toFixed(1)}`).join(' ')
  const h = BOX_EDGE / 2
  const [bx, by] = BOX_CENTER
  const bottom = [[bx - h, by - h, 0], [bx + h, by - h, 0], [bx + h, by + h, 0], [bx - h, by + h, 0]]
  const top = bottom.map((p) => [p[0], p[1], BOX_EDGE])
  const edges: number[][][] = []
  for (let i = 0; i < 4; i++) { edges.push([bottom[i], bottom[(i + 1) % 4]]); edges.push([top[i], top[(i + 1) % 4]]); edges.push([bottom[i], top[i]]) }
  const floorGrid: number[][][] = []
  for (let x = -3; x <= 3; x++) floorGrid.push([[x, -0.5, 0], [x, 4.5, 0]])
  for (let y = 0; y <= 4; y++) floorGrid.push([[-3, y, 0], [3, y, 0]])
  const sc = P(SPHERE.c[0], SPHERE.c[1], SPHERE.c[2])

  const anchors = useMemo(() => anchorPixels(scene), [scene])
  const fit = useMemo(() => alignScaleShift(anchors.map((i) => rel[i]), anchors.map((i) => scene.Z[i])), [anchors, rel, scene])
  const errPct = edge === null ? null : ((edge - BOX_EDGE) / BOX_EDGE) * 100

  return (
    <Widget title="Depth to point cloud viewer" id="m08-cloud">
      <Controls anim={anim} label="Orbit controls">
        <button type="button" className="btn" onClick={() => { setS(fit.s); setT(fit.t) }}>Fit s, t to 24 anchors</button>
        <button type="button" className="btn" onClick={() => { setS(S0); setT(T0); setFx(TRUE_FX) }}>Set truth</button>
      </Controls>
      <div className="controls">
        <Slider label="scale s" min={0.5} max={4} step={0.05} value={s} onChange={setS} />
        <Slider label="shift t" min={-1} max={2} step={0.05} value={t} onChange={setT} unit="m" />
        <Slider label="focal fx" min={30} max={110} step={1} value={fx} onChange={setFx} unit="px" />
        <Slider label="orbit angle" min={-180} max={180} step={2} value={Math.round(az)} onChange={setAz} unit="deg" />
      </div>
      <svg viewBox="0 0 480 300" role="img" aria-label="Orbit view of a point cloud back-projected from a 64 by 48 depth map: a tilted floor, a box and a sphere, with dashed outlines of the true floor grid and box." style={{ width: '100%', height: 'auto', touchAction: 'none' }}>
        <g className="s-grid" opacity={0.7}>
          {floorGrid.map((e, i) => <polyline key={i} points={poly(e)} />)}
        </g>
        <g className="s-dash" fill="none" stroke="var(--ok)" strokeWidth={1.2}>
          {edges.map((e, i) => <polyline key={i} points={poly(e)} />)}
        </g>
        {sc.z > 0.1 && <circle className="s-dash" fill="none" stroke="var(--ok)" strokeWidth={1.2} cx={sc.u} cy={sc.v} r={(SPHERE.r * FOCAL) / sc.z} />}
        {dotPaths.map((d) => (
          <path key={d.key} d={d.d} fill="none" stroke={FILL[d.id]} strokeWidth={d.w} strokeLinecap="round" opacity={0.9} />
        ))}
        <text className="t t-s" x={10} y={18}>grey floor, magenta box, cyan sphere; green dashed = true shapes</text>
      </svg>
      <Readout live>
        <div>{`s = ${s.toFixed(2)}, t = ${t.toFixed(2)} m, fx = ${fx} px (true: s = ${S0}, t = ${T0} m, fx = ${TRUE_FX} px)`}</div>
        <div>{`box edge from the cloud: ${edge === null ? 'n/a' : edge.toFixed(3) + ' m'}, truth ${BOX_EDGE.toFixed(3)} m, error ${errPct === null ? 'n/a' : errPct.toFixed(1) + '%'}`}</div>
        <div>{`median |Z error|: ${err.toFixed(3)} m, points: ${pts.length}`}</div>
        <div>{`least squares on 24 anchors: s = ${fit.s.toFixed(3)}, t = ${fit.t.toFixed(3)}`}</div>
      </Readout>
    </Widget>
  )
}
