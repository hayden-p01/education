import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { applyRows, pcaRows, planeCloud, projStats, randomSubspaceRows, type V3 } from './rp'

const W = 480
const H = 200
const N = 80
const HALF = 70
const CY = 112
const CX = [78, 240, 402]
const SC = 28

/** Fixed oblique view of the 3D cloud: yaw about z, then pitch about x, keep (x, y). */
function view(p: V3): [number, number] {
  const yaw = 0.7
  const pit = -0.9
  const x1 = Math.cos(yaw) * p[0] - Math.sin(yaw) * p[1]
  const y1 = Math.sin(yaw) * p[0] + Math.cos(yaw) * p[1]
  const y2 = Math.cos(pit) * y1 - Math.sin(pit) * p[2]
  return [x1, y2]
}

const clampPx = (v: number) => Math.max(-HALF + 3, Math.min(HALF - 3, v))

function Panel({ cx, title, pts, along }: { cx: number; title: string; pts: [number, number][]; along: number[] }) {
  return (
    <g>
      <rect className="a1-panel" x={cx - HALF} y={CY - HALF} width={2 * HALF} height={2 * HALF} rx={4} />
      <text className="t t-s a1-title" x={cx} y={CY - HALF - 8} textAnchor="middle">
        {title}
      </text>
      {pts.map((p, i) => (
        <circle key={i} className={along[i] > 0 ? 'a1-pt-a' : 'a1-pt-h'} cx={cx + clampPx(p[0] * SC)} cy={CY - clampPx(p[1] * SC)} r={2.6} opacity={0.85} />
      ))}
    </g>
  )
}

export function PcaVsRandom() {
  const [k, setK] = useState('2')
  const [iso, setIso] = useState(false)
  const [draw, setDraw] = useState(1)
  const anim = useSweep({ from: 1, to: 20, steps: 19, value: draw, setValue: (v) => setDraw(Math.round(v)) })
  const kk = Number(k)

  const cloud = useMemo(() => planeCloud(N, 3, iso), [iso])
  const res = useMemo(() => {
    const pRows = pcaRows(cloud.pts, kk)
    const rRows = randomSubspaceRows(kk, draw)
    const scale = Math.sqrt(3 / kk)
    return {
      pca: { rows: pRows, st: projStats(cloud.pts, pRows, 1) },
      rnd: { rows: rRows, st: projStats(cloud.pts, rRows, scale), kept: projStats(cloud.pts, rRows, 1) },
      scale,
    }
  }, [cloud, kk, draw])

  const orig = cloud.pts.map(view)
  const toPts = (rows: V3[], s: number): [number, number][] =>
    cloud.pts.map((p) => {
      const c = applyRows(rows, p, s)
      return [c[0], kk === 2 ? c[1] : 0]
    })
  const pcaPts = toPts(res.pca.rows, 1)
  const rndPts = toPts(res.rnd.rows, res.scale)
  const pc = (x: number) => `${(x * 100).toFixed(1)}%`

  return (
    <Widget title="Random versus PCA on a structured cloud" id="a1-pca">
      <Controls anim={anim}>
        <Select
          label="Output dimension"
          value={k}
          options={[
            { value: '1', label: 'k = 1' },
            { value: '2', label: 'k = 2' },
          ]}
          onChange={setK}
        />
        <Toggle label="Round cloud (no structure)" checked={iso} onChange={setIso} />
        <Slider label="Random draw" min={1} max={20} step={1} value={draw} onChange={setDraw} />
      </Controls>
      <svg className="a1-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A three-dimensional cloud of ${N} points near a plane, and its projection to ${kk} dimension${kk === 1 ? '' : 's'} by PCA and by a random subspace. PCA keeps ${pc(res.pca.st.kept)} of the variance, the random subspace ${pc(res.rnd.kept.kept)}.`}>
        <Panel cx={CX[0]} title="3D cloud (side view)" pts={orig} along={cloud.along} />
        <Panel cx={CX[1]} title="PCA" pts={pcaPts} along={cloud.along} />
        <Panel cx={CX[2]} title="Random × √(3/k)" pts={rndPts} along={cloud.along} />
      </svg>
      <Readout live>
        <div>
          PCA: kept variance {pc(res.pca.st.kept)}, reconstruction error {res.pca.st.recon.toFixed(2)}, distance ratios {res.pca.st.minRatio.toFixed(2)} to {res.pca.st.maxRatio.toFixed(2)}
        </div>
        <div>
          Random: kept variance {pc(res.rnd.kept.kept)}, reconstruction error {res.rnd.kept.recon.toFixed(2)}, distance ratios {res.rnd.st.minRatio.toFixed(2)} to {res.rnd.st.maxRatio.toFixed(2)}
        </div>
        <div>
          worst distance error: PCA {pc(res.pca.st.worst)} (unscaled), random {pc(res.rnd.st.worst)} (scaled by √(3/{kk}) = {res.scale.toFixed(2)})
        </div>
      </Readout>
    </Widget>
  )
}
