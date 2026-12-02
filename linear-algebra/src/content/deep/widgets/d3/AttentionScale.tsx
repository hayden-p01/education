import { useState } from 'react'
import { Controls, Readout, Select, Toggle, Widget, fmt, useSweep } from '../../../../components'
import { DK_CHOICES, T_TOKENS, attention } from './d3Math'

const CELL = 40
const LEFT = 56
const TOP = 30
const SIZE = LEFT + CELL * T_TOKENS + 12

/** The T by T attention weights of random queries and keys, with and without the 1/sqrt(d_k) scale. */
export function AttentionScale() {
  const [idx, setIdx] = useState(0)
  const [scale, setScale] = useState(false)
  const anim = useSweep({ from: 0, to: DK_CHOICES.length - 1, steps: DK_CHOICES.length - 1, value: idx, setValue: setIdx })
  const i = Math.max(0, Math.min(DK_CHOICES.length - 1, Math.round(idx)))
  const dk = DK_CHOICES[i]
  const a = attention(dk, scale)
  const ticks = Array.from({ length: T_TOKENS }, (_, t) => t)

  return (
    <Widget title="Attention weights at initialization" id="d3-attention" ref={anim.ref}>
      <Controls anim={anim} label="Step through key widths">
        <Select label="Key width d_k" value={i} options={DK_CHOICES.map((v, j) => ({ value: j, label: String(v) }))} onChange={setIdx} />
        <Toggle label="Divide scores by √d_k" checked={scale} onChange={setScale} />
      </Controls>
      <svg
        className="d3-svg d3-svg-attn"
        viewBox={`0 0 ${SIZE} ${TOP + CELL * T_TOKENS + 8}`}
        role="img"
        aria-label={`Heat map of the ${T_TOKENS} by ${T_TOKENS} attention weights for d_k = ${dk}, ${scale ? 'with' : 'without'} the square-root scale. Mean largest weight per row is ${fmt(a.meanTop)}.`}
      >
        <text className="d3-tick" x={LEFT + (CELL * T_TOKENS) / 2} y={14} textAnchor="middle">
          keys
        </text>
        {ticks.map((t) => (
          <text key={`c${t}`} className="d3-tick" x={LEFT + CELL * t + CELL / 2} y={TOP - 4} textAnchor="middle">
            {t + 1}
          </text>
        ))}
        {ticks.map((t) => (
          <text key={`r${t}`} className="d3-tick" x={LEFT - 8} y={TOP + CELL * t + CELL / 2 + 4} textAnchor="end">
            q{t + 1}
          </text>
        ))}
        {a.weights.map((row, r) =>
          row.map((w, c) => (
            <rect key={`${r}-${c}`} className="d3-cell" x={LEFT + CELL * c + 1} y={TOP + CELL * r + 1} width={CELL - 2} height={CELL - 2} fillOpacity={0.05 + 0.95 * w} />
          )),
        )}
      </svg>
      <Readout live>
        <div className="d3-pre">
          {`d_k = ${dk}, scale ${scale ? '1/√d_k' : 'none'}\n`}
          {`std of the scores: ${fmt(a.scoreStd, 2)}   (√d_k = ${fmt(Math.sqrt(dk), 2)})\n`}
          {`mean largest weight in a row: ${fmt(a.meanTop, 2)}  (uniform would be ${fmt(1 / T_TOKENS, 2)})\n`}
          {`mean row entropy: ${fmt(a.meanEntropy, 2)} of ${fmt(Math.log(T_TOKENS), 2)} nats`}
        </div>
      </Readout>
    </Widget>
  )
}
