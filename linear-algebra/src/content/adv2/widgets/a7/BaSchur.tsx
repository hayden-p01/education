import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { SpyPlot } from './SpyPlot'
import { baCost, baSpy, type Vis } from './sparse'

const sci = (v: number) => {
  const e = Math.floor(Math.log10(v))
  return `${(v / 10 ** e).toFixed(1)}e${e}`
}

export function BaSchur() {
  const [C, setC] = useState(3)
  const [P, setP] = useState(10)
  const [vis, setVis] = useState<Vis>('all')
  const anim = useSweep({ from: 4, to: 40, steps: 12, value: P, setValue: (v) => setP(Math.round(v)) })

  const spy = useMemo(() => baSpy(C, P, vis), [C, P, vis])
  const cost = useMemo(() => baCost(C, P, vis), [C, P, vis])
  // reduced camera matrix: diagonal blocks from U, off-diagonal blocks filled by the Schur complement
  const red = useMemo(() => {
    const cells = new Array(C * C).fill(0) as (0 | 1 | 3)[]
    for (let i = 0; i < C; i++) cells[i * C + i] = 1
    for (const [i, j] of cost.coupled) {
      cells[i * C + j] = 3
      cells[j * C + i] = 3
    }
    return { n: C, sizes: new Array(C).fill(6), cells }
  }, [C, cost])
  const ratio = cost.denseFlops / cost.schurFlops

  return (
    <Widget title="Bundle adjustment Schur solver" id="a7-ba">
      <Controls anim={anim}>
        <Slider label="Cameras" min={2} max={8} step={1} value={C} onChange={setC} />
        <Slider label="Points" min={4} max={40} step={1} value={P} onChange={setP} />
        <Select
          label="Who sees what"
          value={vis}
          options={[
            { value: 'all', label: 'Every camera sees every point' },
            { value: 'local', label: 'Each point seen by 3 neighbouring cameras' },
          ]}
          onChange={setVis}
        />
      </Controls>
      <svg className="a7-svg" viewBox="0 0 440 250" role="img" aria-label={`Full normal-equation matrix for ${C} cameras and ${P} points, and the reduced camera matrix of ${C} by ${C} blocks. Dense solve costs ${ratio.toFixed(0)} times the reduced solve in a rough count.`}>
        <SpyPlot spy={spy} x0={8} y0={26} size={206} />
        <SpyPlot spy={red} x0={232} y0={26} size={206 * 0.5} />
        <text className="t t-s a7-lab" x={8} y={16}>
          H, {cost.nFull} × {cost.nFull}
        </text>
        <text className="t t-s a7-lab" x={232} y={16}>
          S, {cost.nCam} × {cost.nCam}
        </text>
        {red.cells.length > 0 && (
          <text className="t t-s a7-lab" x={232} y={156}>
            <tspan x={232}>{cost.coupled.length} camera pairs</tspan>
            <tspan x={232} dy={16}>share a point</tspan>
          </text>
        )}
      </svg>
      <Readout live>
        <div>
          blocks of H: U {cost.nCam}×{cost.nCam} ({cost.nnzU} non-zeros), V {cost.nPt}×{cost.nPt} ({cost.nnzV}), W {cost.nCam}×{cost.nPt} ({cost.nnzW})
        </div>
        <div>
          non-zeros: H {cost.nnzFull.toLocaleString('en-US')} of {(cost.nFull ** 2).toLocaleString('en-US')} · S {cost.nnzS.toLocaleString('en-US')} of {(cost.nCam ** 2).toLocaleString('en-US')}
        </div>
        <div>
          rough flops: dense solve {sci(cost.denseFlops)} · Schur route {sci(cost.schurFlops)} · ratio {ratio.toFixed(0)}×
        </div>
      </Readout>
    </Widget>
  )
}
