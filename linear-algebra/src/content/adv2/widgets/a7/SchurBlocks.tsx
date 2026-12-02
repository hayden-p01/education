import { useId, useMemo, useState, type ReactNode } from 'react'
import { Controls, Readout, Select, Slider, Widget, useAnimation } from '../../../../components'
import { gauss2, schur2 } from './sparse'

type Mode = 'solve' | 'gauss'
const W = 440
const H = 300
const cx = 220
const cy = 150
const k = 66

const f2 = (v: number) => (Number.isFinite(v) ? (Math.abs(v) < 0.005 ? 0 : v).toFixed(2) : 'n/a')
const px = (x: number) => cx + k * x
const py = (y: number) => cy - k * y

export function SchurBlocks() {
  const [mode, setMode] = useState<Mode>('solve')
  const [a, setA] = useState(3)
  const [b, setB] = useState(1)
  const [d, setD] = useState(2)
  const [f, setF] = useState(2)
  const [g, setG] = useState(1)
  const clip = useId().replace(/:/g, '')
  const anim = useAnimation({ steps: 3, intervalMs: 1100, autoplay: false, initial: 0, onFrame: () => undefined })
  const t = anim.t

  const sol = useMemo(() => schur2(a, b, d, f, g), [a, b, d, f, g])
  const ga = useMemo(() => gauss2(a, b, d), [a, b, d])

  // a line  p x + q y = r, extended past the plot
  const line = (p: number, q: number, r: number) => {
    const L = 40
    if (Math.abs(q) > Math.abs(p)) {
      const y = (x: number) => (r - p * x) / q
      return { x1: px(-L), y1: py(y(-L)), x2: px(L), y2: py(y(L)) }
    }
    const x = (y: number) => (r - q * y) / p
    return { x1: px(x(-L)), y1: py(-L), x2: px(x(L)), y2: py(L) }
  }

  let body: ReactNode
  let aria = ''
  if (mode === 'solve') {
    const l1 = line(a, b, f)
    const l2 = line(b, d, g)
    aria = `Two lines in the x y plane, one per block row. Step ${t} of 3. ${sol.ok ? `Solution x ${f2(sol.x)}, y ${f2(sol.y)}.` : 'The system is singular.'}`
    body = (
      <>
        <g clipPath={`url(#${clip})`}>
          <line className="a7-ln1" {...l1} />
          <line className={t >= 1 ? 'a7-ln2 a7-hot' : 'a7-ln2'} {...l2} />
          {sol.ok && t >= 2 && <line className="a7-vert" x1={px(sol.x)} x2={px(sol.x)} y1={0} y2={H} />}
          {sol.ok && t >= 3 && <line className="a7-horiz" y1={py(sol.y)} y2={py(sol.y)} x1={0} x2={W} />}
        </g>
        {sol.ok && t >= 3 && <circle className="a7-dot" cx={px(sol.x)} cy={py(sol.y)} r={5} />}
        <text className="t t-s a7-lab1" x={12} y={22}>
          row 1: a x + b y = f
        </text>
        <text className="t t-s a7-lab2" x={12} y={42}>
          row 2: b x + d y = g
        </text>
      </>
    )
  } else {
    const sx = ga.pd ? Math.sqrt(ga.sxx) : 1
    const sy = ga.pd ? Math.sqrt(ga.syy) : 1
    const sc = Math.min(1, 1.9 / Math.max(sx, sy)) // keep the one-sigma ellipse inside the plot
    const pts: string[] = []
    if (ga.pd) {
      const l11 = Math.sqrt(ga.sxx)
      const l21 = ga.sxy / l11
      const l22 = Math.sqrt(Math.max(ga.syy - l21 * l21, 0))
      for (let i = 0; i <= 64; i++) {
        const th = (2 * Math.PI * i) / 64
        const u = Math.cos(th)
        const v = Math.sin(th)
        pts.push(`${px(sc * l11 * u).toFixed(1)},${py(sc * (l21 * u + l22 * v)).toFixed(1)}`)
      }
    }
    const mv = ga.pd ? Math.sqrt(ga.margVar) * sc : 0
    const cv = ga.pd ? Math.sqrt(ga.condVar) * sc : 0
    aria = ga.pd
      ? `One-sigma ellipse of a Gaussian with precision matrix a b b d. Marginal standard deviation of x ${f2(Math.sqrt(ga.margVar))}, conditional ${f2(Math.sqrt(ga.condVar))}. Step ${t} of 3.`
      : 'The matrix is not positive definite, so it is not a precision matrix.'
    body = (
      <>
        <line className="a7-axis" x1={20} x2={W - 20} y1={cy} y2={cy} />
        <line className="a7-axis" x1={cx} x2={cx} y1={14} y2={H - 14} />
        {ga.pd ? (
          <>
            <polygon className="a7-ell" points={pts.join(' ')} />
            {t >= 1 && <line className="a7-marg" x1={px(-mv)} x2={px(mv)} y1={H - 22} y2={H - 22} />}
            {t >= 1 && <line className="a7-marg" x1={px(-mv)} x2={px(-mv)} y1={H - 30} y2={H - 14} />}
            {t >= 1 && <line className="a7-marg" x1={px(mv)} x2={px(mv)} y1={H - 30} y2={H - 14} />}
            {t >= 2 && <line className="a7-cond" x1={px(-cv)} x2={px(cv)} y1={cy} y2={cy} />}
            {t >= 2 && <line className="a7-cond" x1={px(-cv)} x2={px(-cv)} y1={cy - 8} y2={cy + 8} />}
            {t >= 2 && <line className="a7-cond" x1={px(cv)} x2={px(cv)} y1={cy - 8} y2={cy + 8} />}
            <text className="t t-s a7-lab1" x={12} y={22}>
              x across, y up
            </text>
            {t >= 1 && (
              <text className="t t-s a7-lab2" x={12} y={42}>
                bottom: marginal of x
              </text>
            )}
            {t >= 2 && (
              <text className="t t-s a7-lab3" x={12} y={62}>
                middle: x given y = 0
              </text>
            )}
          </>
        ) : (
          <text className="t a7-lab1" x={cx} y={cy - 70} textAnchor="middle">
            not positive definite: a d − b² = {f2(a * d - b * b)}
          </text>
        )}
      </>
    )
  }

  return (
    <Widget title="Schur complement on a 2 × 2 block system" id="a7-schur2">
      <Controls anim={anim}>
        <Select
          label="View"
          value={mode}
          options={[
            { value: 'solve', label: 'Solve a linear system' },
            { value: 'gauss', label: 'Precision matrix of a Gaussian' },
          ]}
          onChange={(v) => {
            setMode(v)
            anim.reset()
          }}
        />
        <Slider label="a" min={0.5} max={4} step={0.25} value={a} onChange={setA} />
        <Slider label="b" min={-3} max={3} step={0.25} value={b} onChange={setB} />
        <Slider label="d" min={0.5} max={4} step={0.25} value={d} onChange={setD} />
        {mode === 'solve' && (
          <>
            <Slider label="f" min={-3} max={3} step={0.25} value={f} onChange={setF} />
            <Slider label="g" min={-3} max={3} step={0.25} value={g} onChange={setG} />
          </>
        )}
      </Controls>
      <svg className="a7-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria}>
        <defs>
          <clipPath id={clip}>
            <rect x={0} y={0} width={W} height={H} />
          </clipPath>
        </defs>
        {mode === 'solve' && (
          <>
            <line className="a7-axis" x1={20} x2={W - 20} y1={cy} y2={cy} />
            <line className="a7-axis" x1={cx} x2={cx} y1={14} y2={H - 14} />
          </>
        )}
        {body}
      </svg>
      <Readout live>
        {mode === 'solve' ? (
          <>
            <div>
              {t === 0 && 'Two block rows, two lines. Press Step to eliminate y.'}
              {t === 1 && `Row 2 solved for y: y = (g − b x) / d = (${f2(g)} − ${f2(b)} x) / ${f2(d)}.`}
              {t === 2 && `Substituted into row 1: S x = f − b g / d, with S = a − b² / d = ${f2(sol.S)} and right side ${f2(sol.rhs)}, so x = ${f2(sol.x)}.`}
              {t === 3 && `Back-substitute: y = (g − b x) / d = ${f2(sol.y)}.`}
            </div>
            <div>{sol.ok ? `solution (x, y) = (${f2(sol.x)}, ${f2(sol.y)})` : 'S or d is zero: no unique solution'}</div>
          </>
        ) : ga.pd ? (
          <>
            <div>
              S = a − b² / d = {f2(a - (b * b) / d)}; marginal variance of x = 1 / S = {f2(ga.margVar)} (also the top-left of Λ⁻¹ = {f2(ga.sxx)})
            </div>
            <div>variance of x given y = 1 / a = {f2(ga.condVar)} (always smaller or equal)</div>
          </>
        ) : (
          <div>a d − b² = {f2(a * d - b * b)} here; it must be positive, and a, d positive, for Λ to be a precision matrix</div>
        )}
      </Readout>
    </Widget>
  )
}
