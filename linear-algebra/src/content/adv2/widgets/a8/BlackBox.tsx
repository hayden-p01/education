import { useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, useSweep } from '../../../../components'
import { BOX_A, BOX_B, eig2sym, eigResidual, krylovSolve2, krylovVectors, matvec, norm, rayleigh } from './iter'

type Mode = 'probe' | 'chain'
const W = 480
const H = 270
const CX = 240
const CY = 135
const D2R = Math.PI / 180
const START = 20

const sx = (x: number, u: number) => CX + u * x
const sy = (y: number, u: number) => CY - u * y

function Arrow({ x, y, u, cls, dot }: { x: number; y: number; u: number; cls: string; dot: string }) {
  return (
    <>
      <line className={cls} x1={CX} y1={CY} x2={sx(x, u)} y2={sy(y, u)} strokeLinecap="round" />
      <circle className={dot} cx={sx(x, u)} cy={sy(y, u)} r={4.5} />
    </>
  )
}

export function BlackBox() {
  const [mode, setMode] = useState<Mode>('probe')
  const [angle, setAngle] = useState(START)
  const [k, setK] = useState(0)
  const [seen, setSeen] = useState<number[]>([START])

  // Every new direction is one probe; returning to the starting direction (Reset) starts the count again.
  const probe = (a: number) => {
    setAngle(a)
    setSeen((s) => (a === START ? [START] : s.includes(a) ? s : [...s, a]))
  }
  const sweepP = useSweep({ from: 0, to: 180, steps: 24, value: angle, setValue: probe })
  const sweepC = useSweep({ from: 0, to: 3, steps: 3, value: k, setValue: setK })
  const anim = mode === 'probe' ? sweepP : sweepC

  const { lam, top } = eig2sym(BOX_A)
  const kk = Math.round(k)

  let body
  let readout
  if (mode === 'probe') {
    const u = 36
    const v = [Math.cos(angle * D2R), Math.sin(angle * D2R)]
    const Av = matvec(BOX_A, v)
    const res = eigResidual(BOX_A, v)
    const found = res < 0.05
    body = (
      <>
        <line className="a8-axis" x1={20} x2={W - 20} y1={CY} y2={CY} />
        <line className="a8-axis" x1={CX} x2={CX} y1={10} y2={H - 10} />
        <circle className="a8-circle" cx={CX} cy={CY} r={u} />
        {seen.map((a) => {
          const p = matvec(BOX_A, [Math.cos(a * D2R), Math.sin(a * D2R)])
          return <circle key={a} className="a8-trail" cx={sx(p[0], u)} cy={sy(p[1], u)} r={3} />
        })}
        <Arrow x={v[0]} y={v[1]} u={u} cls="a8-v" dot="a8-v-dot" />
        <Arrow x={Av[0]} y={Av[1]} u={u} cls="a8-av" dot="a8-av-dot" />
        {found && <circle className="a8-found" cx={sx(Av[0], u)} cy={sy(Av[1], u)} r={11} />}
        <text className="a8-lab-acc" x={14} y={24}>
          v (you choose)
        </text>
        <text className="a8-lab-heat" x={14} y={44}>
          Av (the box answers)
        </text>
        <text className="a8-lab-ok" x={W - 14} y={24} textAnchor="end">
          {found ? 'Av is parallel to v' : ''}
        </text>
      </>
    )
    readout = (
      <>
        <div>
          probes so far = {seen.length} (each one is one multiply by the hidden matrix)
        </div>
        <div>
          v = ({v[0].toFixed(2)}, {v[1].toFixed(2)}), Av = ({Av[0].toFixed(2)}, {Av[1].toFixed(2)})
        </div>
        <div>
          R(v) = {rayleigh(BOX_A, v).toFixed(3)}, residual ‖Av − R(v) v‖ = {res.toFixed(3)} {found ? '(an eigenvector: R(v) is an eigenvalue)' : ''}
        </div>
        <div>
          hidden truth: eigenvalues {lam[0].toFixed(3)} and {lam[1].toFixed(3)}, top direction {(Math.atan2(top[1], top[0]) / D2R).toFixed(1)}°
        </div>
      </>
    )
  } else {
    const u = 100
    const vs = krylovVectors(BOX_A, BOX_B, kk)
    const names = ['b', 'Ab', 'A²b', 'A³b']
    const cls = ['a8-v', 'a8-av', 'a8-a2', 'a8-a3']
    const dots = ['a8-v-dot', 'a8-av-dot', 'a8-a2-dot', 'a8-a3-dot']
    const labs = ['a8-lab-acc', 'a8-lab-heat', 'a8-lab-warn', 'a8-lab']
    body = (
      <>
        <line className="a8-axis" x1={20} x2={W - 20} y1={CY} y2={CY} />
        <line className="a8-axis" x1={CX} x2={CX} y1={10} y2={H - 10} />
        <line className="a8-ghost" x1={sx(-top[0], 125)} y1={sy(-top[1], 125)} x2={sx(top[0], 125)} y2={sy(top[1], 125)} />
        <text className="a8-ax" x={sx(top[0], 125) - 4} y={sy(top[1], 125) - 8} textAnchor="end">
          top eigenvector (hidden)
        </text>
        {vs.map((p, i) => {
          const n = norm(p)
          const ux = p[0] / n
          const uy = p[1] / n
          return (
            <g key={i}>
              <Arrow x={ux} y={uy} u={u} cls={cls[i]} dot={dots[i]} />
              <text className={labs[i]} x={sx(ux, u + 16) + (ux < 0 ? -2 : 2)} y={sy(uy, u + 16) + 4} textAnchor={ux < 0 ? 'end' : 'start'}>
                {names[i]}
              </text>
            </g>
          )
        })}
      </>
    )
    const sol = kk >= 2 ? krylovSolve2(vs[0], vs[1], vs[2]) : null
    readout = (
      <>
        <div>
          multiplies used = {kk}; vectors in hand: {names.slice(0, kk + 1).join(', ')} (drawn as directions only)
        </div>
        <div>
          {vs.map((p, i) => `|${names[i]}| = ${norm(p).toFixed(2)}`).join('   ')}
        </div>
        <div>
          angle to the top eigenvector: {vs.map((p, i) => `${names[i]} ${(Math.abs(Math.atan2(p[1], p[0]) - Math.atan2(top[1], top[0])) / D2R).toFixed(1)}°`).join(', ')}
        </div>
        <div>
          {sol
            ? `A²b = ${sol.c1.toFixed(2)} Ab + (${sol.c2.toFixed(2)}) b, so x = (Ab − ${sol.c1.toFixed(2)} b) / (${sol.c2.toFixed(2)}) = (${sol.x[0].toFixed(3)}, ${sol.x[1].toFixed(3)}); check |Ax − b| = ${norm(matvec(BOX_A, sol.x).map((q, i) => q - BOX_B[i])).toExponential(1)}`
            : kk < 2
              ? 'two multiplies are needed before the span of b, Ab, A²b can solve A x = b in 2D'
              : ''}
        </div>
        {kk >= 3 && <div>A³b adds nothing new: the span stopped growing at dimension 2 = n</div>}
      </>
    )
  }

  return (
    <Widget title="A matrix you can only multiply by" id="a8-blackbox">
      <Controls anim={anim}>
        <Select
          label="Mode"
          value={mode}
          options={[
            { value: 'probe', label: 'Probe with vectors' },
            { value: 'chain', label: 'Chain: b, Ab, A²b' },
          ]}
          onChange={setMode}
        />
        {mode === 'probe' ? (
          <Slider label="Direction of v" min={0} max={180} step={2.5} value={angle} onChange={probe} unit="°" />
        ) : (
          <Slider label="Multiplies" min={0} max={3} step={1} value={k} onChange={setK} />
        )}
      </Controls>
      <svg className="a8-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={mode === 'probe' ? 'A unit vector v and the answer Av of a hidden 2 by 2 symmetric matrix, with the answers to earlier probes drawn as dots.' : 'The vectors b, Ab and A squared b of a hidden matrix, drawn as directions, turning toward the top eigenvector.'}>
        {body}
      </svg>
      <Readout live>{readout}</Readout>
    </Widget>
  )
}
