import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useAnimation } from '../../../../components'
import { schedule, type ScheduleKind } from './noiseMatrix'

const W = 480
const X0 = 58
const X1 = 474
const Y0 = 10
const CH = 22

const KINDS: { value: ScheduleKind; label: string }[] = [
  { value: 'full', label: 'full-sequence' },
  { value: 'autoregressive', label: 'autoregressive' },
  { value: 'pyramid', label: 'pyramid' },
  { value: 'noised-past', label: 'autoregressive, noised past' },
]

export function NoiseLevelMatrix() {
  const [kind, setKind] = useState<ScheduleKind>('pyramid')
  const [T, setT] = useState(6)
  const [n, setN] = useState(3)
  const [kappa, setKappa] = useState(0.15)
  const s = useMemo(() => schedule(kind, T, n, kappa), [kind, T, n, kappa])
  const anim = useAnimation({ steps: s.calls, intervalMs: 500, autoplay: false, initial: 0, onFrame: () => undefined })
  const m = Math.min(anim.t, s.calls)
  const cols = s.calls + 1
  const cw = (X1 - X0) / cols
  const H = Y0 + T * CH + 34
  const col = s.levels.map((r) => r[m])
  const clean = col.filter((v) => v <= 1e-9).length
  return (
    <Widget title="Noise-level matrix" id="noise-level-matrix">
      <div className="a10c">
        <Controls anim={anim} label="Denoising call controls">
          <Select label="schedule" value={kind} options={KINDS} onChange={setKind} />
          <Slider label="frames" min={3} max={8} step={1} value={T} onChange={setT} />
          <Slider label="steps per frame" min={2} max={4} step={1} value={n} onChange={setN} />
          {kind === 'noised-past' && <Slider label="past noise" min={0.05} max={0.4} step={0.05} value={kappa} onChange={setKappa} />}
        </Controls>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Grid of per-frame noise levels. Rows are frames, columns are network calls. Dark cells are noisy, empty cells are clean.">
          {s.levels.map((row, t) => (
            <g key={t}>
              <text className="nm-t" x={X0 - 6} y={Y0 + t * CH + CH / 2 + 4} textAnchor="end">frame {t + 1}</text>
              {row.map((v, j) => (
                <rect key={j} className="nm-cell" x={X0 + j * cw} y={Y0 + t * CH} width={Math.max(1, cw - 1)} height={CH - 2} style={{ fillOpacity: v, opacity: j <= m ? 1 : 0.35 }} />
              ))}
            </g>
          ))}
          <rect className="nm-now" x={X0 + m * cw - 0.5} y={Y0 - 3} width={cw + 1} height={T * CH + 4} />
          <text className="nm-t" x={X0} y={Y0 + T * CH + 18}>call 0</text>
          <text className="nm-t" x={X1} y={Y0 + T * CH + 18} textAnchor="end">call {s.calls}</text>
          <text className="nm-t" x={W / 2} y={Y0 + T * CH + 32} textAnchor="middle">dark = noisy, empty = clean</text>
        </svg>
        <Readout live>
          call {m} of {s.calls}: {clean} of {T} frames clean
          <br />
          network calls = {s.calls}, frame-denoisings = {s.frameDenoisings}
          <br />
          first frame clean at call {s.firstClean}, last at call {s.lastClean}
        </Readout>
      </div>
    </Widget>
  )
}
