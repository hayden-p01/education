import { useState } from 'react'
import { Controls, Fig, Readout, Select, useSweep } from '../../../components'
import { patchStats } from './m04patch'
import './m45.css'

const PATCHES = [32, 16, 14, 8]
const RES = [224, 336, 448]
const IMG = 210
const IX = 16
const IY = 22
const MAT_X = 440
const MAT_Y = 22
const MAT_MAX = 170 // side in px of the biggest matrix we draw (N = 3136 + 1)

export function PatchifyFigure() {
  const [pi, setPi] = useState(1) // index into PATCHES
  const [res, setRes] = useState(224)
  const anim = useSweep({ from: 0, to: PATCHES.length - 1, steps: PATCHES.length - 1, value: pi, setValue: setPi, intervalMs: 900 })
  const P = PATCHES[Math.round(pi)]
  const st = patchStats(res, P)
  const maxN = patchStats(448, 8).tokensWithCls
  const side = Math.max(2, (MAT_MAX * st.tokensWithCls) / maxN)
  const cell = IMG / st.grid
  const lines = []
  for (let i = 1; i < st.grid; i++) {
    lines.push(<line key={`v${i}`} className="s-grid" x1={IX + i * cell} x2={IX + i * cell} y1={IY} y2={IY + IMG} />)
    lines.push(<line key={`h${i}`} className="s-grid" x1={IX} x2={IX + IMG} y1={IY + i * cell} y2={IY + i * cell} />)
  }
  const hi = Math.min(st.grid - 1, Math.floor(st.grid * 0.55)) // highlighted patch (column)
  const hj = Math.min(st.grid - 1, Math.floor(st.grid * 0.4)) // highlighted patch (row)
  const tok = (x: number, label: string, cls: string) => (
    <g key={label + x}>
      <rect className={cls} x={x} y={262} width={34} height={22} rx={3} />
      <text className="t t-s mid" x={x + 17} y={277}>
        {label}
      </text>
    </g>
  )
  return (
    <Fig
      wide
      controls={
        <Controls anim={anim} label="Patch size controls">
          <Select label="patch P" value={Math.round(pi)} options={PATCHES.map((p, i) => ({ value: i, label: `${p} px` }))} onChange={setPi} />
          <Select label="image side" value={res} options={RES.map((r) => ({ value: r, label: `${r} px` }))} onChange={setRes} />
        </Controls>
      }
      readout={
        <Readout live>
          grid <b>{st.grid} x {st.grid}</b> = <b>{st.tokens}</b> patch tokens, +1 CLS = <b>{st.tokensWithCls}</b>. Each patch is {P}·{P}·3 = <b>{st.patchDim}</b> numbers,
          projected to D. Attention matrix per head: {st.tokensWithCls} x {st.tokensWithCls} = <b>{st.attnEntries.toLocaleString('en-US')}</b> entries
          ({st.attnMiB < 10 ? st.attnMiB.toFixed(2) : st.attnMiB.toFixed(0)} MiB in fp16), <b>{st.relCost < 10 ? st.relCost.toFixed(2) : st.relCost.toFixed(1)}x</b> the 224 px, 16 px case.
        </Readout>
      }
      caption={
        <>
          <strong>Patchify turns an image into a sequence.</strong> Change the patch size or the image side. Tokens grow with the square of the grid, and
          the attention matrix grows with the square of the tokens, so doubling the side (224 to 448) gives 4x the tokens and about 16x the attention
          entries. The magenta square on the right is drawn to scale: its side is proportional to the token count.
        </>
      }
    >
      <svg viewBox="0 0 640 300" role="img" aria-label={`A ${res} pixel image cut into a ${st.grid} by ${st.grid} grid of ${P} pixel patches, giving ${st.tokens} tokens plus a class token, and a square showing the ${st.tokensWithCls} by ${st.tokensWithCls} attention matrix drawn to scale.`}>
        <rect className="s-panel" x={IX} y={IY} width={IMG} height={IMG} />
        <circle className="s-acc" cx={IX + IMG * 0.32} cy={IY + IMG * 0.45} r={IMG * 0.2} />
        <rect className="s-heat" x={IX + IMG * 0.52} y={IY + IMG * 0.2} width={IMG * 0.34} height={IMG * 0.5} />
        <rect className="s-ok" x={IX + IMG * 0.08} y={IY + IMG * 0.76} width={IMG * 0.8} height={IMG * 0.12} />
        {lines}
        <rect className="s-line" x={IX} y={IY} width={IMG} height={IMG} />
        <rect className="s-accf" fillOpacity={0.55} x={IX + hi * cell} y={IY + hj * cell} width={cell} height={cell} />
        <text className="t t-s" x={IX} y={IY + IMG + 16}>
          {res} x {res} px, {P} x {P} patches
        </text>
        {/* flatten and project arrow for the highlighted patch */}
        <path className="s-line s-dash" d={`M ${IX + hi * cell + cell / 2} ${IY + hj * cell + cell / 2} C 270 150, 270 230, 290 262`} />
        <text className="t t-s" x={246} y={252}>
          flatten → {st.patchDim}-d
        </text>
        {/* token row */}
        {tok(250, 'CLS', 's-heat')}
        {tok(290, 'p1', 's-acc')}
        {tok(330, 'p2', 's-acc')}
        {tok(370, 'p3', 's-acc')}
        <text className="t mid" x={410} y={277}>
          …
        </text>
        {tok(430, `p${st.tokens}`, 's-acc')}
        <text className="t t-s" x={250} y={298}>
          Linear({st.patchDim} → D) + position embedding
        </text>
        {/* attention matrix to scale */}
        <rect className="s-heat" x={MAT_X} y={MAT_Y} width={side} height={side} />
        <text className="t t-s" x={MAT_X} y={MAT_Y + side + 16}>
          N x N = {st.tokensWithCls} x {st.tokensWithCls}
        </text>
        <text className="t t-s" x={MAT_X} y={MAT_Y + MAT_MAX + 34}>
          drawn to scale
        </text>
        <rect className="s-pend" x={MAT_X} y={MAT_Y} width={MAT_MAX} height={MAT_MAX} />
        <text className="t t-s end" x={MAT_X + MAT_MAX} y={MAT_Y - 6}>
          frame: 448 px, P = 8
        </text>
      </svg>
    </Fig>
  )
}
