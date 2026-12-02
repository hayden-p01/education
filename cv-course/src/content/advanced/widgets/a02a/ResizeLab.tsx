import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, useSweep } from '../../../../components'
import { aliasFrequency } from './aliasing'
import { METHODS, contrast, shrink, sourceRow, type Method } from './resize'
import './widgets.css'

const CELL = 4.5
const X0 = 24
const FACTORS = [2, 3, 4, 6, 8].map((n) => ({ value: n, label: `${n}x smaller` }))

export function ResizeLab() {
  const [period, setPeriod] = useState(5)
  const [n, setN] = useState(4)
  const [method, setMethod] = useState<Method>('nearest')
  const [bars, setBars] = useState(false)
  const anim = useSweep({ from: 2, to: 16, steps: 28, value: period, setValue: setPeriod })
  const { src, out } = useMemo(() => {
    const src = sourceRow(period, bars)
    return { src, out: shrink(src, n, method) }
  }, [period, n, method, bars])
  const f = 1 / period
  const fa = aliasFrequency(f, 1 / n)
  const c = contrast(out, src)
  const nyq = 1 / (2 * n)
  const above = f > nyq + 1e-9
  const verdict = c < 0.1 ? 'stripes removed (flat gray)' : above ? 'stripes survive as a false pattern' : 'stripes survive, as they should'
  const apparent = fa > 1e-6 ? (1 / (fa * n)).toFixed(1) : 'infinite'

  return (
    <Widget title="Shrink a barcode" id="resize-lab">
      <div className="rsl">
        <Controls anim={anim} label="Stripe period sweep controls">
          <Slider label="stripe period" min={2} max={16} step={0.5} value={period} onChange={setPeriod} unit="px" />
          <Select label="Shrink by" value={n} options={FACTORS} onChange={setN} />
          <Select label="Method" value={method} options={METHODS} onChange={setMethod} />
          <Toggle label="bars (square wave)" checked={bars} onChange={setBars} />
        </Controls>
        <svg viewBox="0 0 480 190" role="img" aria-label="A row of stripes, the same row after shrinking, and a bar showing how much stripe contrast is left">
          <text className="rsl-t" x={X0} y={11}>source row, 96 px</text>
          <rect className="rsl-track" x={X0} y={16} width={432} height={30} />
          <rect className="rsl-track" x={X0} y={77} width={432} height={30} />
          {src.map((v, i) => <rect key={i} className="rsl-px" x={X0 + i * CELL} y={16} width={CELL + 0.3} height={30} fillOpacity={v} />)}
          <text className="rsl-t" x={X0} y={72}>after shrinking, drawn at the same width</text>
          {out.map((v, j) => <rect key={j} className="rsl-px rsl-out" x={X0 + j * n * CELL} y={77} width={n * CELL + 0.3} height={30} fillOpacity={Math.max(0, Math.min(1, v))} />)}
          <text className="rsl-t" x={X0} y={134}>stripe contrast left: {(100 * Math.min(1.5, c)).toFixed(0)} percent</text>
          <rect className="rsl-track" x={X0} y={142} width={432} height={12} />
          <rect className={above && c >= 0.1 ? 'rsl-bar rsl-bad' : 'rsl-bar'} x={X0} y={142} width={432 * Math.min(1, c)} height={12} />
          <text className="rsl-t" x={X0} y={180}>0</text>
          <text className="rsl-t" x={X0 + 432} y={180} textAnchor="end">full</text>
        </svg>
        <Readout live>
          stripes at f = {f.toFixed(3)} cycles/px, new Nyquist = {nyq.toFixed(3)} cycles/px ({above ? 'above' : 'below'})
          <br />
          {verdict}
          <br />
          {method === 'nearest' && above ? `nearest picks every ${n}th pixel: false stripes with period ${apparent} output px` : `contrast left ${(100 * c).toFixed(0)} percent`}
        </Readout>
      </div>
    </Widget>
  )
}
