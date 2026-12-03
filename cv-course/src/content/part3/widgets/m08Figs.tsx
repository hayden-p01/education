import { Fig, useUid } from '../../../components'

const W = 64
/** One image row of a synthetic scene: tilted floor, a box in the middle, a ball on the right. Metric Z in meters. */
function scanlineZ(u: number): number {
  if (u < 14) return 6.0 - 0.1 * u // floor receding to the left
  if (u < 34) return 3.2 // front face of the box
  if (u < 40) return 4.6 - 0.05 * u + 0.9 // floor behind
  return 3.5 + 0.045 * (u - 40) - 0.8 * Math.exp(-((u - 50) ** 2) / 30) // floor with a ball in front
}

const nice = (x: number) => x.toFixed(2)

function Panel({ x0, title, sub, ys, unit }: { x0: number; title: string; sub: string; ys: number[]; unit: string }) {
  const lo = Math.min(...ys), hi = Math.max(...ys)
  const px = (i: number) => x0 + 10 + (i / (W - 1)) * 170
  const py = (y: number) => 150 - ((y - lo) / (hi - lo || 1)) * 100
  return (
    <g>
      <rect className="s-panel" x={x0} y={8} width={190} height={192} rx={6} />
      <text className="t t-b" x={x0 + 10} y={28}>{title}</text>
      <text className="t t-s" x={x0 + 10} y={44}>{sub}</text>
      <polyline className="s-lineacc" fill="none" points={ys.map((y, i) => `${px(i).toFixed(1)},${py(y).toFixed(1)}`).join(' ')} />
      <text className="t t-s" x={x0 + 10} y={168}>{`max ${nice(hi)} ${unit}`}</text>
      <text className="t t-s" x={x0 + 10} y={184}>{`min ${nice(lo)} ${unit}`}</text>
    </g>
  )
}

export function ScanlineFig() {
  const us = Array.from({ length: W }, (_, i) => i)
  const z = us.map(scanlineZ)
  const zmin = Math.min(...z), zmax = Math.max(...z)
  const rel = z.map((v) => Math.pow((v - zmin) / (zmax - zmin), 0.4))
  const aff = z.map((v) => (v - 0.5) / 2)
  return (
    <Fig
      wide
      caption={
        <>
          <strong>One scanline, three output types.</strong> The same row of an image as a relative map (any monotone warp of depth), an affine-invariant map (correct up to scale and shift, so the shape matches the metric curve and only the axis labels change) and a metric map. Compare the step where the box starts: the relative curve bends it differently, while the affine-invariant and metric curves are the same shape.
        </>
      }
    >
      <svg viewBox="0 0 640 208" role="img" aria-label="Three line plots of the same image row: relative depth with a warped shape, affine-invariant depth with the true shape on a different axis, and metric depth in meters.">
        <Panel x0={0} title="relative" sub="only order is kept" ys={rel} unit="" />
        <Panel x0={225} title="affine-invariant" sub="d = (Z - t) / s" ys={aff} unit="" />
        <Panel x0={450} title="metric" sub="Z in meters" ys={z} unit="m" />
      </svg>
    </Fig>
  )
}

/** The toy ray of nerf_ray.py: sigma(t), transmittance T(t) and weights w(t). */
function nerfRay() {
  const n = 128
  const t = Array.from({ length: n }, (_, i) => 1 + (3 * i) / (n - 1))
  const dt = t[1] - t[0]
  const sigma = t.map((x) => (x > 2.0 && x < 2.4 ? 8 : 0) + (x > 3.0 && x < 3.5 ? 20 : 0))
  const T: number[] = []
  const w: number[] = []
  let acc = 0
  for (let i = 0; i < n; i++) {
    T.push(Math.exp(-acc))
    w.push(Math.exp(-acc) * (1 - Math.exp(-sigma[i] * dt)))
    acc += sigma[i] * dt
  }
  return { t, sigma, T, w }
}

export function NerfRayFig() {
  const { t, sigma, T, w } = nerfRay()
  const X = (x: number) => 60 + ((x - 1) / 3) * 540
  const rows: { label: string; ys: number[]; max: number; y0: number; cls: string }[] = [
    { label: 'density sigma', ys: sigma, max: 20, y0: 10, cls: 's-lineacc' },
    { label: 'transmittance T', ys: T, max: 1, y0: 90, cls: 's-line' },
    { label: 'weight w = T (1 - e^(-sigma delta))', ys: w, max: Math.max(...w), y0: 170, cls: 's-lineheat' },
  ]
  return (
    <Fig
      wide
      caption={
        <>
          <strong>Volume rendering one ray.</strong> The red slab (t from 2.0 to 2.4) has density 8 and the green slab behind it (3.0 to 3.5) has density 20. After the red slab T has dropped to about 0.04, so the green slab gets a total weight of only about 0.04 even though its density is higher: the front surface hides it. The pixel color is the weighted sum of sample colors; the numbers come from the code below.
        </>
      }
    >
      <svg viewBox="0 0 640 260" role="img" aria-label="Three plots along a ray: density with two slabs, transmittance dropping in steps, and the resulting rendering weights, large at the front of each slab.">
        {rows.map((r) => (
          <g key={r.label}>
            <line className="s-grid" x1={60} y1={r.y0 + 60} x2={600} y2={r.y0 + 60} />
            <text className="t t-s" x={60} y={r.y0 + 5}>{r.label}</text>
            <polyline className={r.cls} fill="none" points={t.map((x, i) => `${X(x).toFixed(1)},${(r.y0 + 60 - (r.ys[i] / r.max) * 50).toFixed(1)}`).join(' ')} />
          </g>
        ))}
        <text className="t t-s" x={60} y={252}>distance along the ray t</text>
        <text className="t t-s end" x={600} y={252}>t = 4</text>
      </svg>
    </Fig>
  )
}

export function SplatFig() {
  const uid = useUid()
  const ell = [
    { cx: 430, cy: 70, rx: 46, ry: 20, rot: -20, label: 'z = 2', cls: 's-acc' },
    { cx: 470, cy: 100, rx: 56, ry: 28, rot: 25, label: 'z = 3', cls: 's-heat' },
    { cx: 450, cy: 130, rx: 70, ry: 40, rot: 0, label: 'z = 4', cls: 's-ok' },
  ]
  return (
    <Fig
      wide
      caption={
        <>
          <strong>From 3D Gaussians to pixels.</strong> Left: one 3D Gaussian (an ellipsoid) is projected with the Jacobian of the perspective map into a screen-space ellipse, the 2D covariance Σ&apos;. Right: the Gaussians that overlap a pixel are sorted by depth and blended front to back, each one multiplying the remaining transmittance by (1 - alpha).
        </>
      }
    >
      <svg viewBox="0 0 640 220" role="img" aria-label="A 3D ellipsoid projected through a camera into a 2D ellipse on the image plane, then three overlapping ellipses at depths 2, 3 and 4 blended into one pixel color.">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path className="ah-acc" d="M0 0 L10 5 L0 10 z" /></marker>
        </defs>
        <circle className="s-box" cx={30} cy={110} r={5} />
        <text className="t t-s" x={14} y={140}>camera</text>
        <ellipse className="s-heat" cx={130} cy={110} rx={36} ry={22} transform="rotate(-25 130 110)" />
        <text className="t t-s" x={90} y={160}>3D Gaussian: mu, Sigma</text>
        <line className="s-line s-dash" x1={30} y1={110} x2={200} y2={80} />
        <line className="s-line s-dash" x1={30} y1={110} x2={200} y2={140} />
        <line className="s-box" x1={200} y1={60} x2={200} y2={160} />
        <ellipse className="s-acc" cx={200} cy={110} rx={5} ry={16} transform="rotate(-10 200 110)" />
        <text className="t t-s" x={170} y={178}>image plane</text>
        <text className="t t-s" x={150} y={196}>Sigma&apos; = J W Sigma W^T J^T</text>
        <line className="s-lineacc" x1={225} y1={110} x2={300} y2={110} markerEnd={`url(#${uid}a)`} />
        <text className="t t-s" x={230} y={100}>sort</text>
        {ell.map((e) => (
          <g key={e.label}>
            <ellipse className={e.cls} fill="none" cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} transform={`rotate(${e.rot} ${e.cx} ${e.cy})`} />
            <text className="t t-s" x={e.cx - 78} y={e.cy + 4}>{e.label}</text>
          </g>
        ))}
        <circle className="s-accf" cx={450} cy={100} r={3} />
        <text className="t t-s" x={430} y={190}>pixel: C = sum c_i alpha_i</text>
        <text className="t t-s" x={430} y={206}>  x prod_(j&lt;i) (1 - alpha_j)</text>
      </svg>
    </Fig>
  )
}
