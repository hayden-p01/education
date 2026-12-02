import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, apply, det, fmt, lerpMat, I2, useSweep, useUid, type Mat2, type Vec2 } from '../../../../components'
import { gridLines, toSvg, polyPoints, UNIT_SQUARE, mapPoly, VIEW_H, VIEW_W } from '../gridTransformMath'
import { ARROWS, PRESETS, areaFactor, cloud, covariance, mapPoints, matches } from './m00Math'

type Mode = 'arrows' | 'grid' | 'cloud'
const MODES: { value: Mode; label: string }[] = [
  { value: 'arrows', label: 'Arrows' },
  { value: 'grid', label: 'Grid' },
  { value: 'cloud', label: 'Cloud' },
]
const NAMES = ['a11', 'a12', 'a21', 'a22']
const ARROW_LABELS = ['x1', 'x2', 'x3']

const seg = (a: Vec2, b: Vec2) => {
  const p = toSvg(a)
  const q = toSvg(b)
  return { x1: p[0], y1: p[1], x2: q[0], y2: q[1] }
}

export function ThreeReadings() {
  const uid = useUid()
  const [mode, setMode] = useState<Mode>('arrows')
  const [A, setA] = useState<Mat2>([1.5, 0.5, 0.5, 1])
  const [t, setT] = useState(1)
  const anim = useSweep({ from: 0, to: 1, steps: 12, value: t, setValue: setT })
  const pts = useMemo(() => cloud(), [])
  const M = lerpMat(I2, A, t)
  const preset = PRESETS.find((p) => matches(p.m, A))?.value ?? 'custom'
  const setEntry = (i: number) => (v: number) => setA(A.map((x, k) => (k === i ? v : x)) as unknown as Mat2)

  const imgPts = mapPoints(M, pts)
  const c0 = covariance(pts)
  const c1 = covariance(imgPts)
  const circle: Vec2[] = Array.from({ length: 64 }, (_, k) => [1.6 * Math.cos((2 * Math.PI * k) / 64), 1.6 * Math.sin((2 * Math.PI * k) / 64)])
  const origin = toSvg([0, 0])
  const ticks = [-3, -2, -1, 1, 2, 3]

  let text = ''
  if (mode === 'arrows') {
    text = ARROWS.map((v, i) => `${ARROW_LABELS[i]} = (${fmt(v[0])}, ${fmt(v[1])})  becomes  A x = (${fmt(apply(M, v)[0])}, ${fmt(apply(M, v)[1])})`).join('\n')
  } else if (mode === 'grid') {
    text = `unit square becomes a parallelogram\narea factor |det A| = ${fmt(areaFactor(M))}  (det A = ${fmt(det(M))})`
  } else {
    text = `cloud covariance before: [${fmt(c0[0])} ${fmt(c0[1])}; ${fmt(c0[2])} ${fmt(c0[3])}]\ncloud covariance after:  [${fmt(c1[0])} ${fmt(c1[1])}; ${fmt(c1[2])} ${fmt(c1[3])}]`
  }

  return (
    <Widget title="Three readings of one matrix" id="m00-three-readings" ref={anim.ref}>
      <div className="m00-top">
        <Select label="Reading" value={mode} options={MODES} onChange={setMode} />
        <Select
          label="Preset"
          value={preset}
          options={[...(preset === 'custom' ? [{ value: 'custom', label: 'Custom' }] : []), ...PRESETS.map((p) => ({ value: p.value, label: p.label }))]}
          onChange={(v) => { const p = PRESETS.find((x) => x.value === v); if (p) { setA(p.m); setT(1) } }}
        />
      </div>
      <div className="m00-entries" role="group" aria-label="Matrix entries">
        {NAMES.map((n, i) => <Slider key={n} label={n} min={-2} max={2} step={0.1} value={A[i]} onChange={setEntry(i)} />)}
      </div>
      <Controls anim={anim} label="Morph from identity" />
      <svg className="m00-svg" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={`The matrix drawn as ${mode}. Determinant ${fmt(det(M))}.`}>
        <defs>
          <clipPath id={`${uid}clip`}><rect x={0} y={0} width={VIEW_W} height={VIEW_H} /></clipPath>
          <marker id={`${uid}ah`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path className="m00-ah" d="M0,0 L10,5 L0,10 z" /></marker>
          <marker id={`${uid}ag`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path className="m00-ahg" d="M0,0 L10,5 L0,10 z" /></marker>
        </defs>
        <g clipPath={`url(#${uid}clip)`}>
          {ticks.map((k) => <line key={`v${k}`} {...seg([k, -3], [k, 3])} className="m00-grid" />)}
          {ticks.map((k) => <line key={`h${k}`} {...seg([-4, k], [4, k])} className="m00-grid" />)}
          <line {...seg([-4, 0], [4, 0])} className="m00-axis" />
          <line {...seg([0, -3], [0, 3])} className="m00-axis" />
          {mode === 'arrows' && ARROWS.map((v, i) => {
            const w = apply(M, v)
            const lp = toSvg([w[0] * 1.08, w[1] * 1.08])
            const lq = toSvg([v[0] * 1.12, v[1] * 1.12])
            return (
              <g key={i}>
                <line {...seg([0, 0], v)} className="m00-in" markerEnd={`url(#${uid}ag)`} />
                <line {...seg([0, 0], w)} className="m00-out" markerEnd={`url(#${uid}ah)`} />
                <text className="m00-lab m00-lab-in" x={lq[0]} y={lq[1]} textAnchor="middle">{ARROW_LABELS[i]}</text>
                <text className="m00-lab m00-lab-out" x={lp[0]} y={lp[1]} textAnchor="middle">Ax{i + 1}</text>
              </g>
            )
          })}
          {mode === 'grid' && (
            <>
              {gridLines(M, 8).map((g, i) => <line key={i} {...seg([g.x1, g.y1], [g.x2, g.y2])} className={g.axis ? 'm00-gaxis' : g.kind === 'v' ? 'm00-gv' : 'm00-gh'} />)}
              <polygon className="m00-ghost" points={polyPoints(UNIT_SQUARE)} />
              <polygon className="m00-sq" points={polyPoints(mapPoly(M, UNIT_SQUARE))} />
            </>
          )}
          {mode === 'cloud' && (
            <>
              <polygon className="m00-ghost" points={polyPoints(circle)} />
              <polygon className="m00-ell" points={polyPoints(mapPoints(M, circle))} />
              {imgPts.map((p, i) => { const q = toSvg(p); return <circle key={i} className="m00-dot" cx={q[0]} cy={q[1]} r={2.6} /> })}
            </>
          )}
          <circle className="m00-origin" cx={origin[0]} cy={origin[1]} r={3} />
        </g>
      </svg>
      <Readout live>
        <div className="m00-pre">{`A = [${fmt(M[0])} ${fmt(M[1])}; ${fmt(M[2])} ${fmt(M[3])}]\n${text}`}</div>
      </Readout>
    </Widget>
  )
}
