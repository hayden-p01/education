import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useAnimation } from '../../../../components'
import { SPECTRA, bound, buildMatrix, gradientDescent, randomSearch, type Norm } from './a2math'

type Method = 'random' | 'gd'
const FRAMES = 60
const PER = 10
const W = 440
const X0 = 54
const X1 = 424
const Y0 = 250
const Y1 = 30

export function TryToBeat() {
  const [spectrum, setSpectrum] = useState(SPECTRA[0].id)
  const [k, setK] = useState(2)
  const [norm, setNorm] = useState<Norm>('fro')
  const [method, setMethod] = useState<Method>('random')
  const anim = useAnimation({ steps: FRAMES, intervalMs: 90, hold: 8, onFrame: () => undefined })
  const frame = anim.t

  const sigma = SPECTRA.find((s) => s.id === spectrum)!.sigma
  const A = useMemo(() => buildMatrix(sigma).A, [sigma])
  const floor = bound(sigma, k, norm)
  const trace = useMemo(
    () => (method === 'random' ? randomSearch(A, k, norm, FRAMES * PER) : gradientDescent(A, k, norm, FRAMES * PER)),
    [A, k, norm, method],
  )
  const n = Math.max(1, frame * PER)
  const shown = trace.trials.slice(0, n)
  const bestNow = trace.best[n - 1]
  const top = Math.max(...trace.trials.slice(0, 12), floor * 1.3) * 1.05
  const px = (i: number) => X0 + ((X1 - X0) * i) / (FRAMES * PER)
  const py = (v: number) => Y0 - ((Y0 - Y1) * Math.min(v, top)) / top
  const bestPath = trace.best.slice(0, n).map((v, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)},${py(v).toFixed(1)}`)
  const stride = Math.max(1, Math.floor(n / 150))
  const aria = `Errors of ${n} rank-${k} competitors against the Eckart-Young floor ${floor.toFixed(3)}. The best so far is ${bestNow.toFixed(3)}.`
  const label = norm === 'fro' ? 'sqrt(σ²k+1 + …)' : 'σk+1'

  return (
    <Widget title="Try to beat the truncated SVD" id="a2-beat" ref={anim.ref}>
      <Controls anim={anim}>
        <Select label="Matrix spectrum" value={spectrum} options={SPECTRA.map((s) => ({ value: s.id, label: s.label }))} onChange={setSpectrum} />
        <Slider label="Rank k" min={1} max={4} step={1} value={k} onChange={setK} />
        <Select
          label="Error measured in"
          value={norm}
          options={[
            { value: 'fro', label: 'Frobenius norm' },
            { value: 'spec', label: 'spectral norm' },
          ]}
          onChange={setNorm}
        />
        <Select
          label="Competitor"
          value={method}
          options={[
            { value: 'random', label: 'Random search on the factors' },
            { value: 'gd', label: 'Gradient descent on the factors' },
          ]}
          onChange={setMethod}
        />
      </Controls>
      <svg className="a2-svg" viewBox={`0 0 ${W} 290`} role="img" aria-label={aria}>
        <line className="a2-axis" x1={X0} x2={X1} y1={Y0} y2={Y0} />
        <line className="a2-axis" x1={X0} x2={X0} y1={Y1} y2={Y0} />
        <line className="a2-bound" x1={X0} x2={X1} y1={py(floor)} y2={py(floor)} />
        {shown.map((v, i) => (i % stride === 0 ? <circle key={i} className="a2-dot3" cx={px(i)} cy={py(v)} r={2.4} /> : null))}
        <path className="a2-best" d={bestPath.join('')} />
        <text className="t t-s a2-lab a2-lab-ok" x={X1} y={Math.max(Y1 + 12, py(floor) - 8)} textAnchor="end">
          floor {label}
        </text>
        <text className="t t-s a2-tick" x={X0 - 6} y={Y1 + 4} textAnchor="end">
          {top.toFixed(1)}
        </text>
        <text className="t t-s a2-tick" x={X0 - 6} y={Y0 + 4} textAnchor="end">
          0
        </text>
        <text className="t t-s a2-ax" x={X1} y={Y0 + 20} textAnchor="end">
          competitors tried
        </text>
        <text className="t t-s a2-ax" x={X0} y={Y1 - 10}>
          error of each rank-{k} matrix
        </text>
      </svg>
      <Readout live>
        <div>competitors tried: {n}; best error so far = {bestNow.toFixed(4)}</div>
        <div>Eckart-Young floor = {floor.toFixed(4)}; gap = {(bestNow - floor).toFixed(4)} (never negative)</div>
        <div>lowest single competitor: {Math.min(...shown).toFixed(4)}</div>
      </Readout>
    </Widget>
  )
}
