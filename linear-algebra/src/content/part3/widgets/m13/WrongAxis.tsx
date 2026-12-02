import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep } from '../../../../components'
import { bestThresholdAccuracy, makeClasses, pca2, scoresAlong, type Pt } from './m13Math'

const W = 400
const C = W / 2
const K = 30
const N = 40
const TILT = 20
const clampPx = (v: number) => Math.min(W - 6, Math.max(6, v))
const tx = (v: number) => Math.min(W - 28, Math.max(28, v))
const ty = (v: number) => Math.min(W - 8, Math.max(18, v))
const rad = (d: number) => (d * Math.PI) / 180

type Axis = 'pc1' | 'pc2'

/** Two classes that differ along the low-variance axis, with one optional outlier, projected on PC1 or PC2. */
export function WrongAxis() {
  const [gap, setGap] = useState(0.7)
  const [dist, setDist] = useState(0)
  const [axis, setAxis] = useState<Axis>('pc1')
  const anim = useSweep({ from: 0, to: 6, steps: 12, value: dist, setValue: setDist })

  const data = useMemo(() => makeClasses(N, 1.5, 0.3, gap, TILT), [gap])
  const clean = useMemo(() => data.map((d) => d.p), [data])
  const labels = useMemo(() => data.map((d) => d.cls), [data])
  const out: Pt | null = dist > 0 ? [dist * Math.cos(rad(TILT + 55)), dist * Math.sin(rad(TILT + 55))] : null
  const all = useMemo<Pt[]>(() => (dist > 0 ? [...clean, [dist * Math.cos(rad(TILT + 55)), dist * Math.sin(rad(TILT + 55))] as const] : clean), [clean, dist])
  const p0 = useMemo(() => pca2(clean), [clean])
  const p = useMemo(() => pca2(all), [all])
  const angOf = (a: number) => (axis === 'pc1' ? a : a + 90)
  const scoresFor = (a: number) => scoresAlong(all, a).slice(0, N)
  const acc1 = bestThresholdAccuracy(scoresFor(p.angleDeg), labels)
  const acc2 = bestThresholdAccuracy(scoresFor(p.angleDeg + 90), labels)
  const shown = scoresAlong(all, angOf(p.angleDeg))
  let rot = p.angleDeg - p0.angleDeg
  rot = ((rot + 90) % 180 + 180) % 180 - 90

  const X = (x: number) => C + x * K
  const Y = (y: number) => 200 - y * K
  const L = 6.5

  return (
    <Widget title="The wrong axis" id="m13-wrong" ref={anim.ref}>
      <Controls anim={anim} label="Move the outlier out">
        <Slider label="Outlier distance" min={0} max={6} step={0.5} value={dist} onChange={setDist} />
        <Slider label="Class gap" min={0} max={1.2} step={0.1} value={gap} onChange={setGap} />
        <Select<Axis> label="Project on" value={axis} options={[{ value: 'pc1', label: 'PC1 (most variance)' }, { value: 'pc2', label: 'PC2 (least variance)' }]} onChange={setAxis} />
      </Controls>
      <svg className="m13-svg" viewBox="0 0 400 470" role="img" aria-label={`Two classes of points, circles and squares, that differ along the short axis of the cloud. PC1 points at ${fmt(p.angleDeg, 0)} degrees. Best one-dimensional accuracy is ${fmt(acc1 * 100, 0)} percent on PC1 and ${fmt(acc2 * 100, 0)} percent on PC2.`}>
        <line className="m13-axis" x1={0} y1={Y(0)} x2={W} y2={Y(0)} />
        <line className="m13-axis" x1={C} y1={0} x2={C} y2={400} />
        <line className="m13-pc2" x1={X(-L * p.u2[0])} y1={Y(-L * p.u2[1])} x2={X(L * p.u2[0])} y2={Y(L * p.u2[1])} />
        <line className="m13-pc1" x1={X(-L * p.u1[0])} y1={Y(-L * p.u1[1])} x2={X(L * p.u1[0])} y2={Y(L * p.u1[1])} />
        {data.map((d, i) =>
          d.cls === 0 ? (
            <circle key={i} className="m13-c0" cx={clampPx(X(d.p[0]))} cy={clampPx(Y(d.p[1]))} r={4} />
          ) : (
            <rect key={i} className="m13-c1" x={clampPx(X(d.p[0])) - 3.6} y={clampPx(Y(d.p[1])) - 3.6} width={7.2} height={7.2} />
          ),
        )}
        {out && (
          <g>
            <path className="m13-out" d={`M${clampPx(X(out[0])) - 6},${clampPx(Y(out[1])) - 6}l12,12m0,-12l-12,12`} />
            <text className="m13-lab m13-lab-out" x={tx(X(out[0]) + 14)} y={ty(Y(out[1]) - 8)} textAnchor="middle">
              outlier
            </text>
          </g>
        )}
        <text className="m13-lab m13-lab-pc" x={tx(X(5.2 * p.u1[0]) + 4)} y={ty(Y(5.2 * p.u1[1]) - 6)} textAnchor="middle">
          PC1
        </text>
        <text className="m13-lab m13-lab-pc" x={tx(X(3.4 * p.u2[0]) + 4)} y={ty(Y(3.4 * p.u2[1]) - 6)} textAnchor="middle">
          PC2
        </text>
        <line className="m13-axis" x1={20} y1={430} x2={W - 20} y2={430} />
        {shown.slice(0, N).map((s, i) => (
          <circle key={i} className={labels[i] === 0 ? 'm13-c0' : 'm13-c1f'} cx={Math.min(W - 10, Math.max(10, C + s * K))} cy={430 + (i % 2 === 0 ? -9 : 9)} r={3.4} />
        ))}
        <text className="m13-tick" x={C} y={464} textAnchor="middle">
          {axis === 'pc1' ? 'shadows on PC1' : 'shadows on PC2'}
        </text>
      </svg>
      <Readout live>
        <div className="m13-pre">
          {`PC1 points at ${fmt(p.angleDeg, 0)}° (clean data: ${fmt(p0.angleDeg, 0)}°), moved by ${fmt(Math.abs(rot), 0)}°\n`}
          {`variances: λ1 = ${fmt(p.l1)}, λ2 = ${fmt(p.l2)}\n`}
          {`best 1D accuracy:  on PC1 ${fmt(acc1 * 100, 0)}%,  on PC2 ${fmt(acc2 * 100, 0)}%`}
        </div>
      </Readout>
    </Widget>
  )
}
