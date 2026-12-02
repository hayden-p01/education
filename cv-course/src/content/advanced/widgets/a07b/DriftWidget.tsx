import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, useAnimation, useUid } from '../../../../components'
import { simulateDrift, type Pt } from './drift'

const N = 60
const OCC_START = 24
const px = (p: Pt): [number, number] => [20 + 1.1 * p[0], 14 + 1.0 * p[1]]
const poly = (pts: Pt[]) => pts.map((p) => px(p).map((v) => v.toFixed(1)).join(',')).join(' ')
const X0 = 40
const X1 = 470
const EY0 = 292
const EH = 78
const ex = (t: number) => X0 + ((X1 - X0) * t) / N

export function DriftWidget() {
  const uid = useUid()
  const [sigma, setSigma] = useState(0.3)
  const [bias, setBias] = useState(0.03)
  const [occLen, setOccLen] = useState(8)
  const [showAnchor, setShowAnchor] = useState(true)
  const sim = useMemo(() => simulateDrift({ n: N, sigma, bias, occStart: OCC_START, occLen, seed: 7 }), [sigma, bias, occLen])
  const anim = useAnimation({ steps: N, intervalMs: 140, onFrame: () => undefined })
  const t = anim.t
  const ymax = Math.max(4, ...sim.errChained.slice(0, t + 1), ...sim.errAnchored.slice(0, t + 1).filter((e) => !Number.isNaN(e)))
  const ey = (e: number) => EY0 - (Math.min(e, ymax) / ymax) * EH
  const chainLine = sim.errChained.slice(0, t + 1).map((e, i) => `${ex(i).toFixed(1)},${ey(e).toFixed(1)}`).join(' ')
  const anchorRuns: string[] = []
  let run: string[] = []
  sim.errAnchored.slice(0, t + 1).forEach((e, i) => {
    if (Number.isNaN(e)) {
      if (run.length) anchorRuns.push(run.join(' '))
      run = []
    } else run.push(`${ex(i).toFixed(1)},${ey(e).toFixed(1)}`)
  })
  if (run.length) anchorRuns.push(run.join(' '))
  const occ = occLen > 0 ? sim.truth.slice(OCC_START, OCC_START + occLen) : []
  const ox0 = occ.length ? Math.min(...occ.map((p) => px(p)[0])) - 10 : 0
  const ox1 = occ.length ? Math.max(...occ.map((p) => px(p)[0])) + 10 : 0
  const visible = sim.visible[t]
  const ec = sim.errChained[t]
  const ea = sim.errAnchored[t]
  return (
    <Widget title="Drift of chained flow" id="drift-widget" ref={anim.ref}>
      <Controls anim={anim} label="Frame controls" speeds={[1, 2, 4]}>
        <Slider label="flow noise" min={0} max={1} step={0.05} value={sigma} onChange={setSigma} unit="px/frame" />
        <Slider label="flow bias" min={0} max={0.1} step={0.01} value={bias} onChange={setBias} unit="px/frame" />
        <Slider label="occluded for" min={0} max={20} step={1} value={occLen} onChange={setOccLen} unit="frames" />
        <Toggle label="show re-anchored track" checked={showAnchor} onChange={setShowAnchor} />
      </Controls>
      <svg viewBox="0 0 480 380" role="img" aria-label="Top: the true path of a point, the path made by chaining per-frame flow, and the path matched back to the query. Bottom: the error of each against the frame number.">
        <defs>
          <clipPath id={`${uid}clip`}>
            <rect x={0} y={0} width={480} height={170} />
          </clipPath>
        </defs>
        <rect className="w-box" x={0} y={0} width={480} height={170} />
        <g clipPath={`url(#${uid}clip)`}>
          {occLen > 0 && <rect className="w-occ" x={ox0} y={4} width={ox1 - ox0} height={162} />}
          <polyline className="w-truth" points={poly(sim.truth.slice(0, t + 1))} />
          <polyline className="w-chain" points={poly(sim.chained.slice(0, t + 1))} />
          {showAnchor && sim.anchored.slice(0, t + 1).map((p, i) => (sim.visible[i] && i % 2 === 0 ? <circle key={i} className="w-anchor-dot" cx={px(p)[0]} cy={px(p)[1]} r={2} /> : null))}
          <circle className="w-chain-dot" cx={px(sim.chained[t])[0]} cy={px(sim.chained[t])[1]} r={4} />
          <circle className="w-dot" cx={px(sim.truth[t])[0]} cy={px(sim.truth[t])[1]} r={4} />
        </g>
        {occLen > 0 && <text className="wt" x={ox0 + 3} y={162}>occluder</text>}
        <text className="wt" x={6} y={186}>white dot = truth, magenta = chained flow, cyan dots = re-anchored</text>
        <line className="w-axis" x1={X0} x2={X1} y1={EY0} y2={EY0} />
        <line className="w-axis" x1={X0} x2={X0} y1={EY0 - EH} y2={EY0} />
        {occLen > 0 && <rect className="w-band" x={ex(OCC_START)} y={EY0 - EH} width={ex(OCC_START + occLen) - ex(OCC_START)} height={EH} />}
        <polyline className="w-chain" points={chainLine} />
        {showAnchor && anchorRuns.map((r, i) => <polyline key={i} className="w-anchor" points={r} />)}
        <line className="w-now" x1={ex(t)} x2={ex(t)} y1={EY0 - EH} y2={EY0} />
        <text className="wt" x={4} y={EY0 - EH + 8}>{ymax.toFixed(0)} px</text>
        <text className="wt" x={4} y={EY0}>0</text>
        <text className="wt" x={X0} y={EY0 + 16}>frame 0</text>
        <text className="wt" x={X1} y={EY0 + 16} textAnchor="end">frame {N}</text>
        <text className="wt" x={X0 + 6} y={EY0 - EH + 8} dx={36}>error against truth</text>
      </svg>
      <Readout live>
        frame {t} of {N}
        <br />
        chained-flow error {ec.toFixed(2)} px (expected rms drift {Math.sqrt(2 * t * sigma * sigma + (t * bias) ** 2).toFixed(2)} px)
        <br />
        {showAnchor ? (
          <>
            re-anchored error {Number.isNaN(ea) ? 'no estimate' : `${ea.toFixed(2)} px`}, visibility flag{' '}
            <span className={visible ? 'w-flag' : 'w-flag w-flag-off'}>{visible ? '1 (visible)' : '0 (occluded)'}</span>
          </>
        ) : (
          're-anchored track hidden'
        )}
      </Readout>
    </Widget>
  )
}
