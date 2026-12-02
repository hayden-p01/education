import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { CANDIDATES, judge, type Dims, type Target } from './m15aMath'

const UW = 14
const UH = 10
const TARGETS: Target[] = ['W.grad', 'X.grad', 'b.grad']
const MARK = { correct: 'ok', error: 'ERROR', 'wrong-shape': 'wrong shape', silent: 'SILENT BUG' } as const

/** Shape checker: pick the formula for each gradient and see whether the shapes agree. */
export function ShapeChecker() {
  const [B, setB] = useState(4)
  const [nin, setNin] = useState(5)
  const [nout, setNout] = useState(4)
  const [pick, setPick] = useState<Record<Target, number>>({ 'W.grad': 1, 'X.grad': 0, 'b.grad': 0 })
  const anim = useSweep({ from: 2, to: 8, steps: 6, value: nout, setValue: (v) => setNout(Math.round(v)) })
  const d: Dims = { B, nin, nout }

  const gw = nout * UW
  const xw = nin * UW
  const ww = nin * UW
  const x0 = 20
  const x1 = x0 + gw + 30
  const x2 = x1 + xw + 30
  const blocks = [
    { name: 'G', x: x0, w: gw, h: B * UH, dims: `(${B}, ${nout})` },
    { name: 'X', x: x1, w: xw, h: B * UH, dims: `(${B}, ${nin})` },
    { name: 'W', x: x2, w: ww, h: nout * UH, dims: `(${nout}, ${nin})` },
  ]
  const verdicts = TARGETS.map((t) => {
    const c = CANDIDATES[t][pick[t]]
    return { t, c, v: judge(t, c, d) }
  })

  return (
    <Widget title="Shape checker" id="m15a-shapes" ref={anim.ref}>
      <Controls anim={anim} label="Sweep out features from 2 to 8">
        <Slider label="Batch B" min={1} max={12} step={1} value={B} onChange={setB} />
        <Slider label="In features" min={2} max={9} step={1} value={nin} onChange={setNin} />
        <Slider label="Out features" min={2} max={9} step={1} value={nout} onChange={setNout} />
      </Controls>
      <div className="m15a-sliders">
        {TARGETS.map((t) => (
          <Select<number>
            key={t}
            label={`${t} =`}
            value={pick[t]}
            options={CANDIDATES[t].map((c, k) => ({ value: k, label: c.label }))}
            onChange={(k) => setPick({ ...pick, [t]: k })}
          />
        ))}
      </div>
      <svg className="m15a-svg" viewBox="0 0 480 190" role="img" aria-label={`Blocks for G ${blocks[0].dims}, X ${blocks[1].dims} and W ${blocks[2].dims}, drawn in proportion.`}>
        {blocks.map((b) => (
          <g key={b.name}>
            <rect className={b.name === 'W' ? 'm15a-blk-w' : b.name === 'G' ? 'm15a-blk-g' : 'm15a-blk-x'} x={b.x} y={34} width={b.w} height={b.h} rx={3} />
            <text className="m15a-lab" x={b.x + b.w / 2} y={24} textAnchor="middle">{b.name}</text>
            <text className="m15a-tick" x={b.x + b.w / 2} y={34 + 120 + 18} textAnchor="middle">{b.dims}</text>
          </g>
        ))}
      </svg>
      <Readout live>
        <div className="m15a-pre">
          {verdicts.map(({ t, c, v }) => `${t} = ${c.label}: ${v.text}  [${MARK[v.verdict]}]`).join('\n')}
          {nin === nout && '\n(in = out: a transposed weight gradient has the right shape, so only the values are wrong)'}
        </div>
      </Readout>
    </Widget>
  )
}
