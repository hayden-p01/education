import { useState } from 'react'
import { Controls, Readout, Select, Widget, useSweep } from '../../../../components'
import { OP_OPTIONS, indices, isContiguous, makeLayout, offsetOf, readCells, type LayoutOp } from './layoutMath'

const W = 480
const tuple = (v: number[]) => (v.length === 1 ? `(${v[0]},)` : `(${v.join(', ')})`)

/** A 3x4 tensor next to its flat buffer: pick an operation and step through the elements. */
export function MemoryLayout() {
  const [op, setOp] = useState<LayoutOp>('base')
  const [cursor, setCursor] = useState(0)
  const anim = useSweep({ from: 0, to: 11, steps: 11, value: cursor, setValue: setCursor })
  const l = makeLayout(op)
  const idx = indices(l.shape)
  const cur = Math.round(cursor) % idx.length
  const here = idx[cur]
  const hereBuf = offsetOf(here, l.strides, l.offset)
  const read = new Set(readCells(l))

  // logical grid (1-D shapes are drawn as one row)
  const rows = l.shape.length === 1 ? 1 : l.shape[0]
  const cols = l.shape.length === 1 ? l.shape[0] : l.shape[1]
  const cell = Math.min(40, 440 / cols)
  const gx0 = (W - cols * cell) / 2
  const gy0 = 22
  const bcell = 36
  const bx0 = (W - 12 * bcell) / 2
  const by0 = gy0 + 4 * 40 + 46
  const H = by0 + bcell + 40
  const cellAt = (ix: number[]): [number, number] => (l.shape.length === 1 ? [0, ix[0]] : [ix[0], ix[1]])
  const [cr, cc] = cellAt(here)
  const fromX = gx0 + cc * cell + cell / 2
  const fromY = gy0 + cr * cell + cell / 2 + cell / 2 - 2
  const toX = bx0 + hereBuf * bcell + bcell / 2
  const formula = here.map((i, j) => `${i}×${l.strides[j]}`).join(' + ')

  return (
    <Widget title="Memory layout viewer" id="m02t-layout" ref={anim.ref}>
      <Controls anim={anim} label="Step through the elements of the tensor, in order">
        <Select<LayoutOp> label="Operation" value={op} options={OP_OPTIONS} onChange={setOp} />
      </Controls>
      <svg
        className="m02t-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`The tensor ${l.code} with shape ${tuple(l.shape)} and strides ${tuple(l.strides)}, drawn above the flat buffer of 12 cells it reads. Element ${here.join(', ')} reads buffer cell ${hereBuf}.`}
      >
        <text className="m02t-cap" x={W / 2} y={14} textAnchor="middle">
          {l.code}
        </text>
        {idx.map((ix, k) => {
          const [r, c] = cellAt(ix)
          const b = offsetOf(ix, l.strides, l.offset)
          return (
            <g key={k}>
              <rect className={k === cur ? 'm02t-cell m02t-on' : 'm02t-cell'} x={gx0 + c * cell} y={gy0 + r * cell} width={cell - 2} height={cell - 2} rx={4} />
              <text className="m02t-val" x={gx0 + c * cell + (cell - 2) / 2} y={gy0 + r * cell + cell / 2 + 4} textAnchor="middle">
                {l.buffer[b]}
              </text>
            </g>
          )
        })}
        <line className="m02t-link" x1={fromX} y1={Math.min(fromY, gy0 + rows * cell + 2)} x2={toX} y2={by0 - 2} />
        {l.buffer.map((v, b) => (
          <g key={b}>
            <rect className={b === hereBuf ? 'm02t-cell m02t-on' : read.has(b) ? 'm02t-cell m02t-read' : 'm02t-cell m02t-skip'} x={bx0 + b * bcell} y={by0} width={bcell - 2} height={bcell} rx={4} />
            <text className="m02t-val" x={bx0 + b * bcell + (bcell - 2) / 2} y={by0 + bcell / 2 + 5} textAnchor="middle">
              {v}
            </text>
            <text className="m02t-tick" x={bx0 + b * bcell + (bcell - 2) / 2} y={by0 + bcell + 16} textAnchor="middle">
              {b}
            </text>
          </g>
        ))}
        <text className="m02t-cap" x={W / 2} y={by0 + bcell + 34} textAnchor="middle">
          {l.copied ? 'new buffer (a copy)' : 'original buffer'}
        </text>
      </svg>
      <Readout live>
        {`${l.code}\nshape ${tuple(l.shape)}  strides ${tuple(l.strides)}  contiguous ${isContiguous(l.shape, l.strides) ? 'yes' : 'no'}  copy ${l.copied ? 'yes' : 'no'}\nelement [${here.join(', ')}] reads buffer cell ${formula} = ${hereBuf}, value ${l.buffer[hereBuf]}\n${l.note}`}
      </Readout>
    </Widget>
  )
}
