import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { chainCost, sci } from './m15bMath'

const BAR_X = 96
const BAR_W = 370
const MAX_LOG = 15 // bars are drawn on a log scale up to 1e15
const bar = (v: number) => (v <= 1 ? 4 : Math.min(BAR_W, Math.max(4, (Math.log10(v) / MAX_LOG) * BAR_W)))
const pow10 = (v: number) => `10^${v} = ${sci(Math.round(10 ** v))}`

/** Forward versus reverse cost of the full Jacobian of a chain of layers, on a log scale. */
export function CostCounter() {
  const [a, setA] = useState(6) // n = 10^a inputs
  const [b, setB] = useState(0) // m = 10^b outputs
  const [w, setW] = useState(100)
  const [k, setK] = useState(8)
  const [ckpt, setCkpt] = useState(false)
  const anim = useSweep({ from: 0, to: 7, steps: 14, value: b, setValue: setB })

  const n = Math.round(10 ** a)
  const m = Math.round(10 ** b)
  const c = useMemo(() => chainCost({ n, m, w, k }), [n, m, w, k])
  const memRev = ckpt ? c.memCheckpoint : c.memReverse
  const revWork = ckpt ? c.reverse + c.extraCheckpoint : c.reverse
  const winner = revWork < c.forward ? 'reverse' : c.forward < revWork ? 'forward' : 'tie'
  const ratio = Math.max(c.forward, revWork) / Math.max(1, Math.min(c.forward, revWork))

  const rows = [
    { y: 28, name: 'forward', v: c.forward, cls: 'm15b-bar-f' },
    { y: 60, name: 'reverse', v: revWork, cls: 'm15b-bar-r' },
    { y: 126, name: 'forward', v: c.memForward, cls: 'm15b-bar-f' },
    { y: 158, name: 'reverse', v: memRev, cls: 'm15b-bar-r' },
  ]
  const label = `Cost of the full Jacobian for ${sci(n)} inputs and ${sci(m)} outputs: forward mode ${sci(c.forward)} multiply-adds, reverse mode ${sci(revWork)}.`
  return (
    <Widget title="Forward versus reverse cost counter" id="m15b-cost" ref={anim.ref}>
      <Controls anim={anim} label="Sweep the number of outputs from 1 up to 10 million">
        <Slider label="Outputs m" min={0} max={7} step={0.5} value={b} onChange={setB} format={pow10} />
        <Slider label="Inputs n" min={0} max={7} step={0.5} value={a} onChange={setA} format={pow10} />
        <Slider label="Layer width w" min={10} max={1000} step={10} value={w} onChange={setW} />
        <Slider label="Layers k" min={2} max={40} step={1} value={k} onChange={setK} />
        <Toggle label="Checkpoint the reverse pass" checked={ckpt} onChange={setCkpt} />
      </Controls>
      <svg className="m15b-svg" viewBox="0 0 480 214" role="img" aria-label={label}>
        <text className="m15b-head" x={8} y={16}>
          multiply-adds (log scale)
        </text>
        <text className="m15b-head" x={8} y={114}>
          numbers stored (log scale)
        </text>
        {rows.map((r) => (
          <g key={r.y}>
            <text className="m15b-name" x={8} y={r.y + 16}>
              {r.name}
            </text>
            <rect className="m15b-track" x={BAR_X} y={r.y} width={BAR_W} height={22} rx={3} />
            <rect className={r.cls} x={BAR_X} y={r.y} width={bar(r.v)} height={22} rx={3} />
          </g>
        ))}
        <text className="m15b-head" x={BAR_X} y={208}>
          1
        </text>
        <text className="m15b-head" x={BAR_X + BAR_W} y={208} textAnchor="end">
          1e15
        </text>
      </svg>
      <Readout live>
        <div className="m15b-pre">
          {`n = ${sci(n)} inputs, m = ${sci(m)} outputs, ${k} layers of width ${w}\n` +
            `forward mode: ${sci(c.forward)} multiply-adds, keeps ${sci(c.memForward)} numbers\n` +
            `reverse mode: ${sci(revWork)} multiply-adds, keeps ${sci(memRev)} numbers${ckpt ? ' (checkpointed, recompute included)' : ''}\n` +
            (winner === 'tie' ? 'Tie on arithmetic.' : `${winner} mode does ${sci(ratio)} times less arithmetic.`)}
        </div>
      </Readout>
    </Widget>
  )
}
