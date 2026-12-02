import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { N, R, estimate, pyramid, shifted, texture } from './costvolume'

const CELL = 4 // display cell size in px (32 x 32 cells for a 64 px texture, 2 px per cell)
const IMG = 32
const AX = 6
const BX = 150
const MX = 300
const MY = 28
const MC = 15 // cost map cell size

type Mode = 'single' | 'pyramid'

export function CostVolumeSlice() {
  const [dx, setDx] = useState(10)
  const [dy, setDy] = useState(-6)
  const [qx, setQx] = useState(32)
  const [qy, setQy] = useState(32)
  const [mode, setMode] = useState<Mode>('pyramid')
  const anim = useSweep({ from: -24, to: 24, steps: 12, value: dx, setValue: (v) => setDx(Math.round(v)) })
  const img1 = useMemo(() => texture(), [])
  const p1 = useMemo(() => pyramid(img1), [img1])
  const img2 = useMemo(() => shifted(img1, dx, dy), [img1, dx, dy])
  const p2 = useMemo(() => pyramid(img2), [img2])
  const est = useMemo(() => estimate(p1, p2, qx, qy, mode === 'single' ? 1 : 3), [p1, p2, qx, qy, mode])
  const cells = (img: { v: Float64Array }) => {
    const out: { x: number; y: number; o: number }[] = []
    for (let y = 0; y < IMG; y++)
      for (let x = 0; x < IMG; x++) {
        const val = (img.v[2 * y * N + 2 * x] + img.v[2 * y * N + 2 * x + 1] + img.v[(2 * y + 1) * N + 2 * x] + img.v[(2 * y + 1) * N + 2 * x + 1]) / 4
        out.push({ x, y, o: Math.min(1, Math.max(0, 0.5 + val / 8)) })
      }
    return out
  }
  const g1 = useMemo(() => cells(img1), [img1])
  const g2 = useMemo(() => cells(img2), [img2])
  const w = 2 * R + 1
  const [fx, fy] = est.flow
  const errPx = Math.hypot(fx - dx, fy - dy)
  const [cx0, cy0] = est.centre
  const tx = dx - cx0 + R // true displacement in the window's cell coordinates
  const ty = dy - cy0 + R
  const max = Math.max(...est.slice)
  const argk = est.slice.indexOf(max)
  const wrap = (a: number) => ((a % N) + N) % N
  const S = CELL / 2 // display px per image px
  return (
    <Widget title="Cost volume slice" id="cost-volume-slice">
      <div className="flw">
        <Controls anim={anim} label="Displacement sweep controls">
          <Select<Mode>
            label="search"
            value={mode}
            options={[
              { value: 'single', label: 'single level, radius 4' },
              { value: 'pyramid', label: 'coarse to fine, 3 levels' },
            ]}
            onChange={setMode}
          />
          <Slider label="true shift dx" min={-24} max={24} step={1} value={dx} onChange={setDx} unit="px" />
          <Slider label="true shift dy" min={-24} max={24} step={1} value={dy} onChange={setDy} unit="px" />
          <Slider label="query x" min={12} max={52} step={1} value={qx} onChange={setQx} unit="px" />
          <Slider label="query y" min={12} max={52} step={1} value={qy} onChange={setQy} unit="px" />
        </Controls>
        <svg viewBox="0 0 440 186" role="img" aria-label="Frame 1 with a query pixel, frame 2 with the matched pixel, and the correlation map over displacements around the current estimate.">
          <text className="flw-t" x={AX} y={14}>frame 1</text>
          <g transform={`translate(${AX} 22)`}>
            <rect className="flw-bg" width={IMG * CELL} height={IMG * CELL} />
            {g1.map((c) => (
              <rect key={`${c.x}-${c.y}`} className="flw-px" x={c.x * CELL} y={c.y * CELL} width={CELL} height={CELL} style={{ fillOpacity: c.o }} />
            ))}
            <rect className="flw-qry" x={qx * S - 4} y={qy * S - 4} width={8} height={8} />
          </g>
          <text className="flw-t" x={BX} y={14}>frame 2</text>
          <g transform={`translate(${BX} 22)`}>
            <rect className="flw-bg" width={IMG * CELL} height={IMG * CELL} />
            {g2.map((c) => (
              <rect key={`${c.x}-${c.y}`} className="flw-px" x={c.x * CELL} y={c.y * CELL} width={CELL} height={CELL} style={{ fillOpacity: c.o }} />
            ))}
            <rect className="flw-win" x={wrap(qx + cx0 - R - 0.5) * S} y={wrap(qy + cy0 - R - 0.5) * S} width={(2 * R + 1) * S} height={(2 * R + 1) * S} />
            <rect className="flw-qry flw-found" x={wrap(qx + fx) * S - 4} y={wrap(qy + fy) * S - 4} width={8} height={8} />
            <path className="flw-true" d={`M${wrap(qx + dx) * S - 5},${wrap(qy + dy) * S - 5} l10,10 m-10,0 l10,-10`} />
          </g>
          <text className="flw-t" x={MX} y={20}>scores, {w} x {w}</text>
          <g transform={`translate(${MX} ${MY})`}>
            {est.slice.map((c, k) => (
              <rect key={k} className="flw-cell" x={(k % w) * MC} y={Math.floor(k / w) * MC} width={MC - 1} height={MC - 1} style={{ fillOpacity: Math.max(0.04, c) }} />
            ))}
            <rect className="flw-argmax" x={(argk % w) * MC} y={Math.floor(argk / w) * MC} width={MC - 1} height={MC - 1} />
            {tx >= 0 && tx < w && ty >= 0 && ty < w && <path className="flw-true" d={`M${tx * MC + 3},${ty * MC + 3} l${MC - 7},${MC - 7} m${-(MC - 7)},0 l${MC - 7},${-(MC - 7)}`} />}
          </g>
          <text className="flw-t" x={MX} y={MY + w * MC + 16}>x true, box best</text>
          <text className="flw-t" x={AX} y={170}>box in frame 2: search window</text>
        </svg>
        <Readout live>
          true shift ({dx}, {dy}) px, estimate ({fx}, {fy}) px, error {errPx.toFixed(1)} px
          <br />
          levels (finest first): {est.levels.map((l) => `(${l[0]}, ${l[1]})`).join(' ')}, reach about {mode === 'single' ? R : R * 4} px
          <br />
          peak correlation {max.toFixed(2)}, soft-argmax {est.soft[0].toFixed(2)}, {est.soft[1].toFixed(2)} (last level, window centred at {est.centre[0]}, {est.centre[1]})
          <br />
          <span className={errPx < 1 ? 'flw-good' : 'flw-bad'}>{errPx < 1 ? 'matched' : 'lost: the true shift is outside the search reach, or a repeat of the texture won'}</span>
        </Readout>
      </div>
    </Widget>
  )
}
