import { useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { layerInfo } from './m00Math'

const CELL = 10
const SLOT = 12 * CELL
const GAP = 28
const TOP = 30

function Block({ x, rows, cols, label, cls }: { x: number; rows: number; cols: number; label: string; cls: string }) {
  const w = cols * CELL
  const h = rows * CELL
  const x0 = x + (SLOT - w) / 2
  return (
    <g>
      <text className="m00-blab" x={x + SLOT / 2} y={18} textAnchor="middle">{label}</text>
      <rect className={`m00-blk ${cls}`} x={x0} y={TOP} width={w} height={h} />
      {Array.from({ length: rows - 1 }, (_, i) => <line key={`r${i}`} className="m00-cell" x1={x0} x2={x0 + w} y1={TOP + (i + 1) * CELL} y2={TOP + (i + 1) * CELL} />)}
      {Array.from({ length: cols - 1 }, (_, i) => <line key={`c${i}`} className="m00-cell" y1={TOP} y2={TOP + h} x1={x0 + (i + 1) * CELL} x2={x0 + (i + 1) * CELL} />)}
    </g>
  )
}

export function LayerShapes() {
  const [inF, setIn] = useState(3)
  const [outF, setOut] = useState(2)
  const [batch, setBatch] = useState(5)
  const [bug, setBug] = useState(false)
  const anim = useSweep({ from: 1, to: 12, steps: 11, value: batch, setValue: (v) => setBatch(Math.round(v)) })
  const info = layerInfo(inF, outF, batch, bug)
  const midLabel = bug ? `W ${outF}×${inF}` : `Wᵀ ${inF}×${outF}`
  const total = 3 * SLOT + 2 * GAP
  const x2 = SLOT + GAP
  const x3 = 2 * (SLOT + GAP)

  return (
    <Widget title="Layer shape calculator" id="m00-layer-shapes" ref={anim.ref}>
      <div className="m00-entries" role="group" aria-label="Layer sizes">
        <Slider label="in features" min={1} max={12} step={1} value={inF} onChange={setIn} />
        <Slider label="out features" min={1} max={12} step={1} value={outF} onChange={setOut} />
        <Slider label="batch" min={1} max={12} step={1} value={batch} onChange={setBatch} />
        <Toggle label="Forget the transpose (compute X @ W)" checked={bug} onChange={setBug} />
      </div>
      <Controls anim={anim} label="Sweep the batch size" />
      <svg className="m00-svg m00-svg-layer" viewBox={`0 0 ${total} ${TOP + 12 * CELL + 28}`} role="img" aria-label={`X of shape ${batch} by ${inF} times ${bug ? 'W' : 'W transpose'} gives shape ${info.status === 'error' ? 'error' : `${batch} by ${outF}`}.`}>
        <Block x={0} rows={batch} cols={inF} label={`X ${batch}×${inF}`} cls="blk-x" />
        <Block x={x2} rows={bug ? outF : inF} cols={bug ? inF : outF} label={midLabel} cls="blk-w" />
        {info.status === 'error' ? (
          <g>
            <text className="m00-blab m00-bad" x={x3 + SLOT / 2} y={18} textAnchor="middle">shape error</text>
            <rect className="m00-blk blk-bad" x={x3 + SLOT / 2 - 20} y={TOP} width={40} height={40} />
          </g>
        ) : (
          <Block x={x3} rows={batch} cols={outF} label={`Y ${batch}×${outF}`} cls={info.status === 'silent' ? 'blk-bad' : 'blk-y'} />
        )}
        <text className="m00-op" x={SLOT + GAP / 2} y={TOP + 14} textAnchor="middle">@</text>
        <text className="m00-op" x={2 * SLOT + 1.5 * GAP} y={TOP + 14} textAnchor="middle">=</text>
      </svg>
      <Readout live>
        <div className="m00-pre">{`layer = nn.Linear(${inF}, ${outF})\nlayer.weight.shape = (${info.weight[0]}, ${info.weight[1]})   <- (out, in)\nparameters = ${inF}*${outF} + ${outF} = ${info.params}\ncourse matrix A is ${outF} x ${inF}: maps R^${inF} to R^${outF}\nX.shape = (${batch}, ${inF})\n${info.message}`}</div>
      </Readout>
    </Widget>
  )
}
