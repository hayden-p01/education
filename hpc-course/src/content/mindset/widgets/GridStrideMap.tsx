import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { Readout, Widget } from '../../../components'
import { useReadoutHtml } from './util'

const N = 48
const PITCH = 15
const X0 = 6
const Y0 = 44
const CLS = ['c-warp', 's-heat', 's-ok', 's-box']

export function GridStrideMap() {
  const [T, setT] = useState(16)
  const [curRaw, setCur] = useState(3)
  const cur = curRaw >= T ? T - 1 : curRaw
  const svgRef = useRef<SVGSVGElement>(null)
  const out = useRef<HTMLDivElement>(null)
  const iters = Math.ceil(N / T)

  const html = useMemo(() => {
    const mine: number[] = []
    for (let j = cur; j < N; j += T) mine.push(j)
    return `T = <b>${T}</b> threads cover n = 48 in <b>${iters}</b> iteration${iters > 1 ? 's' : ''}. Thread <b>${cur}</b> (highlighted; hover another element to change) handles elements <b>${mine.join(', ')}</b>. In every iteration the ${Math.min(T, 32)} lowest threads of a warp read adjacent elements, so loads stay coalesced.`
  }, [T, cur, iters])
  useReadoutHtml(out, html)

  const onMove = (ev: PointerEvent<SVGSVGElement>) => {
    const sv = svgRef.current
    if (!sv) return
    const rect = sv.getBoundingClientRect()
    const vx = (ev.clientX - rect.left) * (720 / rect.width)
    const i = Math.floor((vx - X0) / PITCH)
    if (i < 0 || i >= N) return
    const t = i % T
    if (t !== cur) setCur(t)
  }

  return (
    <Widget title="Interactive: which thread owns which element?">
      <div className="mnd-controls">
        <label>
          Total threads T{' '}
          <select value={T} onChange={(e) => setT(Number(e.target.value))}>
            <option value={6}>6</option>
            <option value={12}>12</option>
            <option value={16}>16</option>
            <option value={48}>48</option>
          </select>
        </label>
        <span className="mnd-pill">n = 48 elements</span>
      </div>
      <div className="fig-scroll">
        <svg
          ref={svgRef}
          className="mnd-svg"
          viewBox="0 0 720 150"
          role="img"
          aria-label="Forty-eight elements in a row, each labeled with the thread index that owns it under a grid-stride loop. Elements are shaded by loop iteration."
          onPointerMove={onMove}
          onClick={(e) => onMove(e as unknown as PointerEvent<SVGSVGElement>)}
        >
          <text className="t t-s" x={X0} y={16}>element index (n = 48), label = owner thread t = i % T, shade = loop iteration k = floor(i / T)</text>
          {Array.from({ length: N }, (_, i) => {
            const t = i % T
            const k = Math.floor(i / T)
            const mine = t === cur
            return (
              <g key={i}>
                <rect className={mine ? 's-accf' : CLS[k % 4]} x={X0 + i * PITCH} y={Y0} width={PITCH - 1} height={34} rx={2} />
                <text className={'t mid' + (mine ? ' t-on' : '')} x={X0 + i * PITCH + (PITCH - 1) / 2} y={Y0 + 22} style={{ fontSize: 9, pointerEvents: 'none' }}>{t}</text>
                {i % 8 === 0 && <text className="t t-s" x={X0 + i * PITCH} y={Y0 - 4} style={{ fontSize: 9 }}>{i}</text>}
              </g>
            )
          })}
          {Array.from({ length: iters }, (_, kk) => {
            const a = kk * T
            const b = Math.min(N, a + T) - 1
            const yy = Y0 + 46 + (kk % 2) * 14
            return (
              <g key={`k${kk}`}>
                <line className="s-line" x1={X0 + a * PITCH} y1={yy} x2={X0 + (b + 1) * PITCH - 2} y2={yy} />
                {iters <= 8 && <text className="t t-s" x={X0 + a * PITCH} y={Y0 + 72 + (kk % 2) * 12} style={{ fontSize: 10 }}>{'k=' + kk}</text>}
              </g>
            )
          })}
        </svg>
      </div>
      <Readout ref={out} live />
    </Widget>
  )
}
