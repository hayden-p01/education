import { useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, useAnimation, useUid, fmt } from '../../../../components'
import { SYSTEMS, coeffs, eliminate, lowerFromMults, matMul, num, type Frame } from './elimMath'
import { VIEW_H, VIEW_W, XMAX, YMAX, lineEnds, toSvg } from './solveMath'

const ticks = [-4, -3, -2, -1, 1, 2, 3, 4]
const seg = (a: readonly [number, number], b: readonly [number, number]) => {
  const p = toSvg(a)
  const q = toSvg(b)
  return { x1: p[0], y1: p[1], x2: q[0], y2: q[1] }
}
const vec = (x: readonly (number | null)[]) => `(${x.map((v) => (v === null ? '?' : num(v))).join(', ')})`

function Grid({ rows, title, pad = false }: { rows: number[][]; title: string; pad?: boolean }) {
  return (
    <div className="m04-gbox">
      <div className="m04-gtitle">{title}</div>
      <table className="m04-mat" aria-label={title}>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j} className={pad && v === 0 ? 'z' : undefined}>{num(v)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function EliminationStepper() {
  const uid = useUid()
  const [key, setKey] = useState('two')
  const [t, setT] = useState(0)
  const [showLU, setShowLU] = useState(false)
  const sys = SYSTEMS.find((s) => s.key === key) ?? SYSTEMS[0]
  const n = sys.A[0].length
  const { frames, summary } = eliminate(sys, t)
  const { frames: f0 } = eliminate(sys, 0)
  const { frames: f1 } = eliminate(sys, 1)
  const anim = useAnimation({ steps: frames.length - 1, intervalMs: 900, autoplay: false, initial: 0, hold: 3, onFrame: () => {} })
  const { goto } = anim
  const fr: Frame = frames[Math.min(anim.t, frames.length - 1)]
  const last = frames[frames.length - 1]
  const atEnd = anim.t >= frames.length - 1
  const solved = summary.consistent && last.x
  const two = n === 2

  const L = lowerFromMults(n, fr.mults)
  const U = coeffs(fr.m)
  const LU = matMul(L, U)
  const PA = fr.perm.map((i) => sys.A[i])
  const luOk = LU.every((r, i) => r.every((v, j) => Math.abs(v - PA[i][j]) < 1e-9))

  const xFinal = last.x
  const xp = f0[f0.length - 1].x
  const x1 = f1[f1.length - 1].x
  const dir = xp && x1 ? x1.map((v, i) => (v as number) - (xp[i] as number)) : null
  const resid = xFinal ? sys.A.map((r, i) => r.reduce((s, a, j) => s + a * (xFinal[j] as number), 0) - sys.b[i]) : null

  const lines = fr.m.map((r) => ({ a: r[0], b: r[1], c: r[2] }))
  const ghost = f0[0].m.map((r) => ({ a: r[0], b: r[1], c: r[2] }))
  const sol = two && solved ? (last.x as number[]) : null
  const moved = anim.t > 0

  const readout = [
    `step ${anim.t} of ${frames.length - 1}: ${fr.note}`,
    `pivot columns so far: ${fr.pivots.length ? fr.pivots.map((c) => c + 1).join(', ') : 'none'}${fr.free.length ? `   free columns: ${fr.free.map((c) => c + 1).join(', ')}` : ''}`,
    `multipliers so far: ${fr.mults.length ? fr.mults.map((u) => `ℓ${u.i + 1}${u.j + 1} = ${num(u.v)}`).join(', ') : 'none'}`,
    ...(summary.free.length ? [`free variable${summary.free.length > 1 ? 's' : ''}: ${summary.free.map((c) => `x${c + 1}`).join(', ')} = t = ${fmt(t, 1)}`] : []),
    ...(fr.x ? [`unknowns so far: x = ${vec(fr.x)}`] : []),
    ...(atEnd && xFinal && resid
      ? [`x = ${vec(xFinal)}   A x − b = ${vec(resid.map((v) => (Math.abs(v) < 1e-9 ? 0 : v)))}`, ...(summary.free.length && xp && dir ? [`that is x_p + t v with x_p = ${vec(xp)} and v = ${vec(dir)}`] : [])]
      : []),
    ...(atEnd && !summary.consistent ? [`no solution: row ${(summary.inconsistentRow ?? 0) + 1} says 0 = ${num(last.m[summary.inconsistentRow ?? 0][n])}`] : []),
    ...(atEnd ? [`rank = number of pivots = ${summary.rank}`] : []),
  ].join('\n')

  return (
    <Widget title="Elimination stepper" id="m04-elimination" ref={anim.ref}>
      <div className="m04-root">
        <div className="m04-top">
          <Select label="System" value={key} options={SYSTEMS.map((s) => ({ value: s.key, label: s.label }))} onChange={(v) => { setKey(v); goto(0) }} />
          <Toggle label="Show L and U" checked={showLU} onChange={setShowLU} />
          {summary.free.length > 0 && <Slider label="free variable t" min={-3} max={3} step={0.5} value={t} onChange={setT} />}
        </div>
        <div className="m04-augwrap">
          <table className="m04-aug" aria-label="Augmented matrix">
            <thead>
              <tr>
                {Array.from({ length: n }, (_, j) => (
                  <th key={j} className={fr.pivots.includes(j) ? 'piv' : fr.free.includes(j) ? 'free' : undefined}>x{j + 1}</th>
                ))}
                <th className="bcol">b</th>
              </tr>
            </thead>
            <tbody>
              {fr.m.map((r, i) => (
                <tr key={i}>
                  {r.map((v, j) => (
                    <td key={j} className={[j === n ? 'bcol' : '', fr.hot && fr.hot[0] === i && fr.hot[1] === j ? 'hot' : '', v === 0 && j < n ? 'z' : ''].filter(Boolean).join(' ') || undefined}>
                      {num(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {showLU && (
          <div className="m04-lu">
            <Grid rows={L} title="L (multipliers so far)" />
            <span className="m04-times">×</span>
            <Grid rows={U} title="U (the matrix now)" pad />
            <span className="m04-times">=</span>
            <span className={luOk ? 'm04-ok' : 'm04-bad'}>{luOk ? (fr.perm.every((p, i) => p === i) ? 'A' : 'P A') : 'not equal'}</span>
          </div>
        )}
        {two && (
          <svg className="m04-svg" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={`The two equations as lines at step ${anim.t}. ${sol ? `The solution point (${num(sol[0])}, ${num(sol[1])}) does not move.` : ''}`}>
            <defs>
              <clipPath id={`${uid}ec`}><rect x={0} y={0} width={VIEW_W} height={VIEW_H} /></clipPath>
            </defs>
            <g clipPath={`url(#${uid}ec)`}>
              {ticks.map((k) => <line key={`v${k}`} {...seg([k, -YMAX], [k, YMAX])} className="m04-grid" />)}
              {ticks.filter((k) => Math.abs(k) <= 3).map((k) => <line key={`h${k}`} {...seg([-XMAX, k], [XMAX, k])} className="m04-grid" />)}
              <line {...seg([-XMAX, 0], [XMAX, 0])} className="m04-axis" />
              <line {...seg([0, -YMAX], [0, YMAX])} className="m04-axis" />
              {moved && ghost.map((l, i) => { const e = lineEnds(l); return e ? <line key={`g${i}`} {...seg(e[0], e[1])} className="m04-ghost" /> : null })}
              {lines.map((l, i) => { const e = lineEnds(l); return e ? <line key={i} {...seg(e[0], e[1])} className={i === 0 ? 'm04-row1' : 'm04-row2'} /> : null })}
              {sol && <circle cx={toSvg([sol[0], sol[1]])[0]} cy={toSvg([sol[0], sol[1]])[1]} r={6} className="m04-sol" />}
            </g>
            <text className="t t-b m04-lab" x={8} y={20}>{anim.t === 0 ? 'start' : `step ${anim.t}`}</text>
          </svg>
        )}
        {two && <p className="m04-legend"><span className="m04-sw m04-sw4" /> row 1 <span className="m04-sw m04-sw5" /> row 2 <span className="m04-sw m04-sw6" /> the first picture, dashed <span className="m04-sw m04-sw7" /> the solution</p>}
        <Controls anim={anim} label="Step through elimination" />
        <Readout live>
          <div className="m04-pre">{readout}</div>
        </Readout>
      </div>
    </Widget>
  )
}
