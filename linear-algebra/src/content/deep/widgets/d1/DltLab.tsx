import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, gaussian, rng, useSweep, useUid } from '../../../../components'
import { centerOf, dlt, intrinsics, project, projectionMatrix, rmsReprojection, rodrigues, type Mat, type V3 } from './cameraMath'

const K = intrinsics(800, 800, 320, 240)
const R = rodrigues([0.2, -0.4, 0.1])
const T: V3 = [0.3, -0.2, 8]
const P_TRUE = projectionMatrix(K, R, T)
const C_TRUE: V3 = [-(R[0][0] * T[0] + R[1][0] * T[1] + R[2][0] * T[2]), -(R[0][1] * T[0] + R[1][1] * T[1] + R[2][1] * T[2]), -(R[0][2] * T[0] + R[1][2] * T[1] + R[2][2] * T[2])]
const MAXN = 16
const BASE = (() => {
  const r = rng(11)
  return Array.from({ length: MAXN }, () => ({ X: [(r() - 0.5) * 3, (r() - 0.5) * 2, (r() - 0.5) * 2] as V3, g: [gaussian(r), gaussian(r)] }))
})()
const OFFSET: V3 = [5000, 5000, 8000]

// image panel: a crop of the 640 by 480 image
const U0 = 130
const V0 = 120
const S = 1.15
const W = 460
const H = 300
const ix = (u: number) => 10 + (u - U0) * S
const iy = (v: number) => 4 + (v - V0) * S

type Fit = { P: Mat; rms: number; cerr: number; s: number[] }
const cut = (v: number, d = 2) => (Number.isFinite(v) ? (Math.abs(v) < 5 * 10 ** -(d + 1) ? 0 : v).toFixed(d) : 'undefined')

/** The DLT with noise, normalization, units and a flat scene: watch the reprojection error and the singular values of A. */
export function DltLab() {
  const uid = useUid()
  const [sigma, setSigma] = useState(0.5)
  const [n, setN] = useState(8)
  const [norm, setNorm] = useState(true)
  const [mm, setMm] = useState(true)
  const [flat, setFlat] = useState(false)
  const anim = useSweep({ from: 0, to: 3, steps: 12, value: sigma, setValue: setSigma })

  const res = useMemo(() => {
    const pts = BASE.slice(0, n).map((b) => ({ ...b, Xw: (flat ? [b.X[0], b.X[1], 0] : b.X) as V3 }))
    const obs = pts.map((b) => {
      const q = project(P_TRUE, b.Xw)
      return [q.u + sigma * b.g[0], q.v + sigma * b.g[1]]
    })
    const clean = pts.map((b) => {
      const q = project(P_TRUE, b.Xw)
      return [q.u, q.v]
    })
    const X = pts.map((b) => (mm ? b.Xw.map((v, i) => v * 1000 + OFFSET[i]) : [...b.Xw]))
    const Ct = mm ? C_TRUE.map((v, i) => v * 1000 + OFFSET[i]) : [...C_TRUE]
    const dist = mm ? 8000 : 8
    const fit = (normalize: boolean): Fit => {
      const { P, s } = dlt(X, obs, normalize)
      const c = centerOf(P)
      return { P, s, rms: rmsReprojection(P, X, obs), cerr: (100 * Math.hypot(c[0] - Ct[0], c[1] - Ct[1], c[2] - Ct[2])) / dist }
    }
    return { obs, clean, X, raw: fit(false), nrm: fit(true) }
  }, [sigma, n, mm, flat])

  const cur = norm ? res.nrm : res.raw
  const proj = res.X.map((x) => project(cur.P, x as V3))
  const MAG = 10
  const tail = (f: Fit) => f.s.slice(-3).map((v) => (v / f.s[0]).toExponential(1)).join(', ')

  return (
    <Widget title="DLT lab: noise, units, normalization and flat scenes" id="d1-dlt-lab" ref={anim.ref}>
      <Controls anim={anim} label="Add noise">
        <Slider label="Pixel noise" min={0} max={3} step={0.25} value={sigma} onChange={setSigma} unit="px" />
        <Slider label="Points" min={6} max={MAXN} step={1} value={n} onChange={setN} />
        <Toggle label="Normalize first" checked={norm} onChange={setNorm} />
        <Toggle label="World in mm, far from the origin" checked={mm} onChange={setMm} />
        <Toggle label="All points on one wall (Z = 0)" checked={flat} onChange={setFlat} />
      </Controls>
      <svg className="d1-svg" viewBox={`0 0 ${W + 20} ${H + 8}`} role="img" aria-label={`Observed pixels (circles) and the pixels predicted by the estimated camera (crosses), with the gaps drawn ${MAG} times longer. RMS reprojection error ${cut(cur.rms)} pixels.`}>
        <defs>
          <clipPath id={`${uid}c`}>
            <rect x={10} y={4} width={W} height={H} />
          </clipPath>
        </defs>
        <rect className="d1-panel" x={10} y={4} width={W} height={H} />
        <g clipPath={`url(#${uid}c)`}>
          {res.obs.map((o, i) => {
            const q = proj[i]
            const ex = o[0] + MAG * (q.u - o[0])
            const ey = o[1] + MAG * (q.v - o[1])
            // A flat scene can leave P undetermined, and then a point may project to 0/0: draw no cross for it.
            const ok = Number.isFinite(ex) && Number.isFinite(ey)
            return (
              <g key={i}>
                {ok && <line className="d1-resid" x1={ix(o[0])} y1={iy(o[1])} x2={ix(ex)} y2={iy(ey)} />}
                <circle className="d1-dot" cx={ix(o[0])} cy={iy(o[1])} r={4} />
                {ok && <path className="d1-cross" d={`M${ix(ex) - 4},${iy(ey) - 4}l8,8m0,-8l-8,8`} />}
              </g>
            )
          })}
        </g>
      </svg>
      <p className="d1-note">Circles: the noisy pixels you measured. Crosses: where the estimated camera puts the same points, drawn at {MAG} times the true gap so small errors show.</p>
      <Readout live>
        <div className="d1-pre">
          {`A is ${2 * n} by 12\n`}
          {`raw         rms ${cut(res.raw.rms)} px   center error ${cut(res.raw.cerr)}% of range\n`}
          {`normalized  rms ${cut(res.nrm.rms)} px   center error ${cut(res.nrm.cerr)}% of range\n`}
          {`conditioning of A, largest over 11th singular value: raw ${res.raw.s[0] / res.raw.s[10] < 1e4 ? (res.raw.s[0] / res.raw.s[10]).toFixed(0) : (res.raw.s[0] / res.raw.s[10]).toExponential(1)}, normalized ${res.nrm.s[0] / res.nrm.s[10] < 1e4 ? (res.nrm.s[0] / res.nrm.s[10]).toFixed(0) : (res.nrm.s[0] / res.nrm.s[10]).toExponential(1)}\n`}
          {`last three singular values of A (relative, ${norm ? 'normalized' : 'raw'}): ${tail(cur)}`}
          {flat ? '\nFlat scene: several singular values collapse to zero, so P is not determined.' : ''}
        </div>
      </Readout>
    </Widget>
  )
}
