import { useEffect, useMemo, useState } from 'react'
import { Widget, Controls, Readout, Select, useAnimation, useUid, det, fmt, fmtMat, svd2, type Mat2 } from '../../../components'
import { PRESETS, STEPS, factors, sceneAt, stageFrame, stageOf } from './svdStepsMath'
import './svdSteps.css'

const SIZE = 400
const STAGES = ['Input', 'After Vᵀ', 'After Σ', 'After U']
const NAMES = ['a11', 'a12', 'a21', 'a22']

export type SvdStepsProps = { initial?: Mat2 }

const matRows = (label: string, m: Mat2): string[] => {
  const [r1, r2] = fmtMat(m)
  const pad = ' '.repeat(label.length)
  return [`${label}${r1}`, `${pad}${r2}`]
}

export function SvdSteps({ initial }: SvdStepsProps) {
  const [A, setA] = useState<Mat2>(initial ?? PRESETS[0].m)
  const [drafts, setDrafts] = useState<string[]>(() => (initial ?? PRESETS[0].m).map((x) => String(x)))
  const [preset, setPreset] = useState(initial ? 'custom' : PRESETS[0].id)
  const uid = useUid()

  const anim = useAnimation({ steps: STEPS, intervalMs: 90, hold: 14, onFrame: () => undefined })
  const { refresh } = anim
  useEffect(() => refresh(), [A, refresh])

  const f = useMemo(() => factors(A), [A])
  const svd = useMemo(() => svd2(A), [A])
  const t = anim.t
  const scene = useMemo(() => sceneAt(A, f, t), [A, f, t])
  const stage = stageOf(t)

  const R = Math.max(1.3, f.s1 * 1.28)
  const k = SIZE / 2 / R
  const X = (x: number) => SIZE / 2 + x * k
  const Y = (y: number) => SIZE / 2 - y * k
  const path = (pts: readonly (readonly [number, number])[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(2)},${Y(p[1]).toFixed(2)}`).join('')

  const setMatrix = (m: Mat2, id: string) => {
    setA(m)
    setDrafts(m.map((x) => String(Math.round(x * 1e4) / 1e4)))
    setPreset(id)
  }
  const onPreset = (id: string) => {
    const p = PRESETS.find((q) => q.id === id)
    if (p) setMatrix(p.m, id)
  }
  const onCell = (i: number, s: string) => {
    const next = drafts.slice()
    next[i] = s
    setDrafts(next)
    const nums = next.map((x) => (x.trim() === '' ? NaN : Number(x)))
    if (nums.every(Number.isFinite)) {
      setA(nums as unknown as Mat2)
      setPreset('custom')
    }
  }

  const detA = det(A)
  const rank1 = f.s2 < 0.01
  const flips = f.s2signed < -1e-9 && !rank1
  const stepText = [
    'Stage 0: the unit circle with the right singular vectors v1 and v2. The dashed curve is where A sends it.',
    `Step 1 of 3: Vᵀ rotates by ${fmt(f.thetaDeg, 1)}° and puts v1 on the x axis and v2 on the y axis.`,
    `Step 2 of 3: Σ stretches by σ1 = ${fmt(f.s1)} along x and σ2 = ${fmt(f.s2)} along y${flips ? ', and flips the y direction' : ''}.`,
    `Step 3 of 3: U rotates by ${fmt(f.phiDeg, 1)}° and the ellipse lands on the dashed curve.`,
  ][stage]

  const labels =
    stage <= 1 ? ['v₁', 'v₂'] : stage === 2 ? ['σ₁e₁', 'σ₂e₂'] : ['σ₁u₁', 'σ₂u₂']
  const ariaLabel = `Unit circle transformed by the SVD in three steps. ${STAGES[stage]}. Singular values ${fmt(f.s1)} and ${fmt(f.s2)}.`

  const eps = 1e-9
  const tip = (v: readonly [number, number]) => {
    const len = Math.hypot(v[0], v[1])
    return len < eps ? { x: X(0), y: Y(0), L: 0 } : { x: X(v[0]), y: Y(v[1]), L: len }
  }
  const t1 = tip(scene.v1)
  const t2 = tip(scene.v2)
  const lab = (p: { x: number; y: number }, v: readonly [number, number]) => {
    const len = Math.hypot(v[0], v[1]) || 1
    return { x: Math.min(SIZE - 22, Math.max(22, p.x + (v[0] / len) * 20)), y: Math.min(SIZE - 6, Math.max(18, p.y - (v[1] / len) * 20 + 6)) }
  }
  const l1 = lab(t1, scene.v1)
  const l2 = lab(t2, scene.v2)

  const rows = [
    ...matRows('A  = ', A),
    ...matRows('U  = ', svd.U),
    ...matRows('Σ  = ', [svd.s[0], 0, 0, svd.s[1]]),
    ...matRows('Vᵀ = ', svd.Vt),
  ]

  return (
    <Widget title="SVD: rotate, stretch, rotate" id="svd-steps" ref={anim.ref}>
      <div className="svd-steps">
        <div className="svd-mat controls">
          <Select
            label="Matrix"
            value={preset}
            options={[...PRESETS.map((p) => ({ value: p.id, label: p.label })), { value: 'custom', label: 'custom' }]}
            onChange={onPreset}
          />
          <div className="svd-cells" role="group" aria-label="Matrix entries">
            {NAMES.map((n, i) => (
              <label key={n}>
                {n}
                <input type="number" step={0.1} aria-label={n} value={drafts[i]} onChange={(e) => onCell(i, e.target.value)} />
              </label>
            ))}
          </div>
        </div>

        <svg className="svd-svg" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={ariaLabel}>
          <defs>
            <marker id={`${uid}a1`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path className="ah-acc" d="M0,0 L10,5 L0,10 z" />
            </marker>
            <marker id={`${uid}a2`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path className="ah-heat" d="M0,0 L10,5 L0,10 z" />
            </marker>
          </defs>
          <line className="svd-axis" x1={0} y1={Y(0)} x2={SIZE} y2={Y(0)} />
          <line className="svd-axis" x1={X(0)} y1={0} x2={X(0)} y2={SIZE} />
          <path className="svd-ghost" d={path(scene.ghost) + 'Z'} />
          <path className="svd-circle" d={path(scene.circle) + 'Z'} />
          <line className="svd-tick" x1={X(scene.tick[0][0])} y1={Y(scene.tick[0][1])} x2={X(scene.tick[1][0])} y2={Y(scene.tick[1][1])} />
          <circle className="svd-dot" cx={X(scene.dot[0])} cy={Y(scene.dot[1])} r={4.5} />
          {t1.L > 0.02 && <line className="svd-v1" x1={X(0)} y1={Y(0)} x2={t1.x} y2={t1.y} markerEnd={`url(#${uid}a1)`} />}
          {t2.L > 0.02 && <line className="svd-v2" x1={X(0)} y1={Y(0)} x2={t2.x} y2={t2.y} markerEnd={`url(#${uid}a2)`} />}
          {t1.L > 0.02 && (
            <text className="t t-b svd-lab1" x={l1.x} y={l1.y} textAnchor="middle">
              {labels[0]}
            </text>
          )}
          {t2.L > 0.02 && (
            <text className="t t-b svd-lab2" x={l2.x} y={l2.y} textAnchor="middle">
              {labels[1]}
            </text>
          )}
        </svg>

        <Controls anim={anim} showBack>
          <div className="btnrow svd-stages" role="group" aria-label="Jump to stage">
            {STAGES.map((s, i) => (
              <button key={s} type="button" className={stage === i && t === stageFrame(i) ? 'btn on' : 'btn'} onClick={() => anim.goto(stageFrame(i))}>
                {s}
              </button>
            ))}
          </div>
        </Controls>

        <Readout live>
          <pre className="svd-pre">{rows.join('\n')}</pre>
          <div>
            σ1 = {fmt(f.s1)}, σ2 = {fmt(f.s2)}; Vᵀ rotates by {fmt(f.thetaDeg, 1)}°, U rotates by {fmt(f.phiDeg, 1)}°
          </div>
          <div>
            det A = {detA < -eps ? '−' : ''}σ1σ2 = {detA < -eps ? '−' : ''}({fmt(f.s1)} × {fmt(f.s2)}) = {fmt(detA)}
          </div>
          <div className="svd-note">{stepText}</div>
          {rank1 && <div>rank 1: σ2 = 0, the circle collapses to a segment</div>}
          {flips && <div>det &lt; 0: Σ step includes a flip, or U includes a reflection in the usual convention</div>}
        </Readout>
      </div>
    </Widget>
  )
}
