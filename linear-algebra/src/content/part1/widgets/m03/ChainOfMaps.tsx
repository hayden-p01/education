import { useState } from 'react'
import { Controls, Readout, Select, Toggle, Widget, apply, det, fmt, mul, useAnimation, type Mat2 } from '../../../../components'
import { F_SHAPE, UNIT_SQUARE, VIEW_H, VIEW_W, mapPoly, polyPoints, toSvg } from '../gridTransformMath'
import { chainAt, shoelace } from './detMath'
import { Entry } from './Entry'

const STEPS = 24
const PRESETS: { value: string; label: string; m: Mat2 }[] = [
  { value: 'stretch', label: 'Stretch x by 2', m: [2, 0, 0, 1] },
  { value: 'shear', label: 'Shear', m: [1, 1, 0, 1] },
  { value: 'rot', label: 'Rotate 30°', m: [0.866, -0.5, 0.5, 0.866] },
  { value: 'mirror', label: 'Mirror across y = x', m: [0, 1, 1, 0] },
  { value: 'half', label: 'Scale by 0.5', m: [0.5, 0, 0, 0.5] },
]
const F_AREA = shoelace(F_SHAPE)

function MatrixBox({ title, prefix, m, onChange }: { title: string; prefix: string; m: Mat2; onChange: (m: Mat2) => void }) {
  const hit = PRESETS.find((p) => p.m.every((x, i) => Math.abs(x - m[i]) < 1e-9))?.value ?? 'custom'
  const opts = [...(hit === 'custom' ? [{ value: 'custom', label: 'Custom' }] : []), ...PRESETS.map((p) => ({ value: p.value, label: p.label }))]
  return (
    <div className="m03-mbox">
      <Select label={title} value={hit} options={opts} onChange={(v) => { const p = PRESETS.find((x) => x.value === v); if (p) onChange(p.m) }} />
      <div className="m03-entries m03-e2" role="group" aria-label={`Entries of ${title}`}>
        {['11', '12', '21', '22'].map((n, i) => (
          <Entry key={n} name={`${prefix}${n}`} value={m[i]} onCommit={(v) => onChange(m.map((x, k) => (k === i ? Math.max(-3, Math.min(3, v)) : x)) as unknown as Mat2)} />
        ))}
      </div>
    </div>
  )
}

export function ChainOfMaps() {
  const [A, setA] = useState<Mat2>([2, 0, 0, 1])
  const [B, setB] = useState<Mat2>([1, 1, 0, 1])
  const [swap, setSwap] = useState(false)
  const anim = useAnimation({ steps: STEPS, intervalMs: 90, autoplay: false, initial: 'end', hold: 6, onFrame: () => {} })
  const { goto } = anim

  const first = swap ? A : B
  const second = swap ? B : A
  const s = (2 * anim.t) / STEPS
  const M = chainAt(first, second, s)
  const final = mul(second, first)
  const other = mul(first, second)
  const phase = s < 1 ? (swap ? 'applying A' : 'applying B') : (swap ? 'applying B' : 'applying A')
  const shapeArea = shoelace(mapPoly(M, F_SHAPE)) / F_AREA
  const edit = (set: (m: Mat2) => void) => (m: Mat2) => {
    set(m)
    goto(STEPS)
  }

  return (
    <Widget title="Chain of two maps" id="m03-chain" ref={anim.ref}>
      <div className="m03-root">
        <div className="m03-pair">
          <MatrixBox title="Matrix A" prefix="a" m={A} onChange={edit(setA)} />
          <MatrixBox title="Matrix B" prefix="b" m={B} onChange={edit(setB)} />
        </div>
        <Toggle label="Swap order (apply A first, compute BA)" checked={swap} onChange={(v) => { setSwap(v); goto(STEPS) }} />
        <svg className="m03-svg" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={`The letter F after ${swap ? 'A then B' : 'B then A'}. Its area is multiplied by ${fmt(det(M))} so far.`}>
          <g>
            <line className="m03-axis" x1={0} y1={toSvg([0, 0])[1]} x2={VIEW_W} y2={toSvg([0, 0])[1]} />
            <line className="m03-axis" x1={toSvg([0, 0])[0]} y1={0} x2={toSvg([0, 0])[0]} y2={VIEW_H} />
            <polygon className="m03-ghost" points={polyPoints(UNIT_SQUARE)} />
            <polygon className="m03-ghost-other" points={polyPoints(mapPoly(other, F_SHAPE))} />
            <polygon className={det(M) < 0 ? 'm03-sq flip' : 'm03-sq'} points={polyPoints(mapPoly(M, UNIT_SQUARE))} />
            <polygon className="m03-shape" points={polyPoints(mapPoly(M, F_SHAPE))} />
          </g>
          <text className="t t-b m03-lab" x={8} y={20}>{s <= 0 ? 'start' : phase}</text>
        </svg>
        <Controls anim={anim} label="Animate the chain" />
        <Readout live>
          <div className="m03-pre">
            {`det B = ${fmt(det(B))}\ndet A = ${fmt(det(A))}\ndet A x det B = ${fmt(det(A) * det(B))}\n`}
            {`det(AB) = ${fmt(det(mul(A, B)))}   det(BA) = ${fmt(det(mul(B, A)))}\n`}
            {`area scale so far (${s <= 0 ? 'start' : phase}) = ${fmt(det(M))}\n`}
            {`F image area / F area = ${fmt(shapeArea)}\n`}
            {`F corner (0.15, 0.05) lands at (${fmt(apply(final, F_SHAPE[0])[0])}, ${fmt(apply(final, F_SHAPE[0])[1])})`}
          </div>
        </Readout>
      </div>
    </Widget>
  )
}
