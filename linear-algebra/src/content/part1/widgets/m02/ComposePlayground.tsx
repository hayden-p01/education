import { useState } from 'react'
import { Controls, Readout, Select, Toggle, Widget, apply, det, fmt, fmtMat, mul, useAnimation, useUid, type Mat2 } from '../../../../components'
import { F_SHAPE, UNIT_SQUARE, VIEW_H, VIEW_W, gridLines, mapPoly, polyPoints, toSvg } from '../gridTransformMath'
import { COMPOSE_PRESETS, COMPOSE_STEPS, chained, composePresetOf, stageMatrix, stageName } from './composeMath'
import { Entry } from './Entry'

const ORIG = gridLines([1, 0, 0, 1], 10)
const line = (l: { x1: number; y1: number; x2: number; y2: number }) => {
  const a = toSvg([l.x1, l.y1])
  const b = toSvg([l.x2, l.y2])
  return { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }
}

function MatrixBox({ title, prefix, m, onChange }: { title: string; prefix: string; m: Mat2; onChange: (m: Mat2) => void }) {
  const hit = composePresetOf(m)
  const opts = [...(hit === 'custom' ? [{ value: 'custom', label: 'Custom' }] : []), ...COMPOSE_PRESETS.map((p) => ({ value: p.value, label: p.label }))]
  return (
    <div className="m02-mbox">
      <Select label={title} value={hit} options={opts} onChange={(v) => { const p = COMPOSE_PRESETS.find((x) => x.value === v); if (p) onChange(p.m) }} />
      <div className="m02-entries" role="group" aria-label={`Entries of ${title}`}>
        {['11', '12', '21', '22'].map((n, i) => (
          <Entry key={n} name={`${prefix}${n}`} value={m[i]} onCommit={(v) => onChange(m.map((x, k) => (k === i ? Math.max(-3, Math.min(3, v)) : x)) as unknown as Mat2)} />
        ))}
      </div>
    </div>
  )
}

/** Two editable matrices applied one after the other; flip the order and compare where the grid ends up. */
export function ComposePlayground() {
  const uid = useUid()
  const [A, setA] = useState<Mat2>([1, 1, 0, 1])
  const [B, setB] = useState<Mat2>([0, -1, 1, 0])
  const [swap, setSwap] = useState(false)
  const anim = useAnimation({ steps: COMPOSE_STEPS, intervalMs: 90, autoplay: false, initial: 'end', hold: 6, onFrame: () => {} })
  const { goto } = anim

  const first = swap ? A : B
  const second = swap ? B : A
  const [n1, n2] = swap ? ['A', 'B'] : ['B', 'A']
  const prod = swap ? 'BA' : 'AB'
  const other = swap ? 'AB' : 'BA'
  const s = (2 * anim.t) / COMPOSE_STEPS
  const M = stageMatrix(first, second, s)
  const final = chained(first, second)
  const alt = chained(second, first)
  const finalRows = fmtMat(final)
  const altRows = fmtMat(alt)
  const e1f = apply(first, [1, 0])
  const e1s = apply(second, e1f)
  const edit = (set: (m: Mat2) => void) => (m: Mat2) => {
    set(m)
    goto(COMPOSE_STEPS)
  }
  const flipped = det(M) < 0
  const shown = mapPoly(M, F_SHAPE)

  return (
    <Widget title="Composition playground" id="m02-compose" ref={anim.ref}>
      <div className="m02-root">
        <div className="m02-pair">
          <MatrixBox title="Matrix A" prefix="a" m={A} onChange={edit(setA)} />
          <MatrixBox title="Matrix B" prefix="b" m={B} onChange={edit(setB)} />
        </div>
        <Toggle label="Order BA (apply A first). Off means AB (apply B first)" checked={swap} onChange={(v) => { setSwap(v); goto(COMPOSE_STEPS) }} />
        <svg className="m02-svg" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={`The plane after ${n1} then ${n2}, the product ${prod}. The letter F ends where ${prod} sends it; the dotted outline is where ${other} would send it.`}>
          <defs>
            <clipPath id={`${uid}clip`}><rect x={0} y={0} width={VIEW_W} height={VIEW_H} /></clipPath>
          </defs>
          <g clipPath={`url(#${uid}clip)`}>
            {ORIG.map((l, i) => <line key={i} {...line(l)} className={l.axis ? 'm02-axis' : 'm02-grid'} />)}
            {gridLines(M, 10).filter((l) => !l.axis).map((l, i) => <line key={i} {...line(l)} className="m02-tgrid" />)}
            <polygon className="m02-alt" points={polyPoints(mapPoly(alt, F_SHAPE))} />
            <polygon className={flipped ? 'm02-sq flip' : 'm02-sq'} points={polyPoints(mapPoly(M, UNIT_SQUARE))} />
            <polygon className="m02-shape" points={polyPoints(shown)} />
          </g>
          <text className="t t-b m02-lab" x={8} y={20}>{stageName(s, n1, n2)}</text>
        </svg>
        <Controls anim={anim} label="Animate the chain" />
        <Readout live>
          <div className="m02-pre">
            {`${n1} first, then ${n2}: the product is ${prod}\n`}
            {`${prod} = ${finalRows[0]}  ${finalRows[1]}\n`}
            {`${other} = ${altRows[0]}  ${altRows[1]}\n`}
            {`e1 -> ${n1}: (${fmt(e1f[0])}, ${fmt(e1f[1])}) -> ${n2}: (${fmt(e1s[0])}, ${fmt(e1s[1])})  = column 1 of ${prod}\n`}
            {`det A = ${fmt(det(A))}, det B = ${fmt(det(B))}, det ${prod} = ${fmt(det(final))}, det ${other} = ${fmt(det(mul(first, second)))}\n`}
            {`same place? ${final.every((x, i) => Math.abs(x - alt[i]) < 1e-9) ? 'yes, these two commute' : 'no, order matters'}`}
          </div>
        </Readout>
      </div>
    </Widget>
  )
}
