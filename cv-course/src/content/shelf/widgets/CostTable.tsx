import { useState } from 'react'
import { Controls, Readout, Slider, Table, Widget, useSweep } from '../../../components'
import { DEFAULT_COST, costBreakdown } from './costs'
import type { CostInputs } from './costs'

export default function CostTable() {
  const [c, setC] = useState<CostInputs>(DEFAULT_COST)
  const set = <K extends keyof CostInputs>(k: K) => (v: number) => setC((p) => ({ ...p, [k]: v }))
  const r = costBreakdown(c)
  // Play sweeps the share of crops routed to the VLM, the term that usually dominates the cost.
  const anim = useSweep({ from: 0, to: 0.5, steps: 25, value: c.ambiguousShare, setValue: set('ambiguousShare') })
  return (
    <Widget title="Cost per photo" id="cost-per-photo">
      <Controls anim={anim} label="Sweep the VLM routing share" />
      <div className="sh-calc">
        <Slider label="Tiles per photo" min={1} max={40} step={1} value={c.tiles} onChange={set('tiles')} />
        <Slider label="Crops per photo" min={20} max={300} step={5} value={c.crops} onChange={set('crops')} />
        <Slider label="Routed to VLM" min={0} max={0.5} step={0.01} value={c.ambiguousShare} onChange={set('ambiguousShare')} format={(v) => `${Math.round(v * 100)}%`} />
        <Slider label="VLM price" min={0} max={0.02} step={0.001} value={c.vlmPerCall} onChange={set('vlmPerCall')} unit="USD/call" />
        <Slider label="GPU price" min={0.3} max={4} step={0.1} value={c.gpuPerHour} onChange={set('gpuPerHour')} unit="USD/h" />
        <Slider label="Detector time" min={5} max={60} step={1} value={c.detMsPerTile} onChange={set('detMsPerTile')} unit="ms/tile" />
      </div>
      <Table label="Cost per photo breakdown">
        <thead>
          <tr>
            <th>Stage</th>
            <th>Unit cost</th>
            <th>Calls</th>
            <th>ms</th>
            <th>USD per photo</th>
            <th>Share</th>
          </tr>
        </thead>
        <tbody>
          {r.rows.map((x) => (
            <tr key={x.stage}>
              <td>{x.stage}</td>
              <td>{x.unit}</td>
              <td>{x.calls}</td>
              <td className="num">{x.ms.toFixed(0)}</td>
              <td className="num">{x.usd.toFixed(5)}</td>
              <td className="num">{r.totalUsd > 0 ? Math.round((100 * x.usd) / r.totalUsd) : 0}%</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <Readout live>
        total {r.totalUsd.toFixed(4)} USD per photo, {r.totalMs.toFixed(0)} ms of compute per photo, {Math.round(r.perDay).toLocaleString('en-US')} USD per day at{' '}
        {c.photosPerDay.toLocaleString('en-US')} photos. Dominant term: <b>{r.dominant}</b>.
      </Readout>
    </Widget>
  )
}
