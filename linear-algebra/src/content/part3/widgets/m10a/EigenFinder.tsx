import { useState } from 'react'
import { Controls, Readout, Slider, Toggle, Widget, apply, eig2, fmt, norm, useSweep, type Mat2, type Vec2 } from '../../../../components'
import { MatrixPicker } from './MatrixPicker'
import { crossAv, lineAngle, turnDeg, unitAt } from './eigenMath'

const U = 34
const W = 480
const H = 270
const OX = W / 2
const OY = H / 2
const sx = (x: number) => OX + x * U
const sy = (y: number) => OY - y * U
const pt = (p: Vec2) => `${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`
const ARC_N = 72

// Strip plot of v x Av against the angle
const PW = 480
const PH = 130
const PL = 40
const PR = 12
const PT = 14
const PB = 28

function Arrow({ to, cls }: { to: Vec2; cls: string }) {
  const len = norm(to)
  if (len < 1e-6) return null
  const ux = to[0] / len
  const uy = to[1] / len
  const tip = to
  const back = (k: number, s: number): Vec2 => [tip[0] - ux * k - uy * s, tip[1] - uy * k + ux * s]
  const l = 0.28
  const w = 0.12
  return (
    <g className={cls}>
      <line x1={sx(0)} y1={sy(0)} x2={sx(tip[0])} y2={sy(tip[1])} />
      <polygon points={`${pt(tip)} ${pt(back(l, w))} ${pt(back(l, -w))}`} />
    </g>
  )
}

export function EigenFinder() {
  const [A, setA] = useState<Mat2>([4, 1, 2, 3])
  const [deg, setDeg] = useState(0)
  const [reveal, setReveal] = useState(false)
  const anim = useSweep({ from: 0, to: 360, steps: 72, value: deg, setValue: setDeg })

  const v = unitAt(deg)
  const Av = apply(A, v)
  const turn = turnDeg(A, deg)
  const len = norm(Av)
  const onLine = Number.isFinite(turn) && (Math.abs(turn) < 1.5 || Math.abs(Math.abs(turn) - 180) < 1.5)
  const lam = Math.abs(turn) < 90 ? len : -len

  const e = eig2(A)
  const lines: { dir: Vec2; ev: number }[] = []
  if (e.kind === 'real') {
    if (e.vectors) e.vectors.forEach((d, i) => lines.push({ dir: d, ev: e.values[i] }))
    else {
      // a single eigen line (shear): the null direction of A - lambda I
      const l = e.values[0]
      const r1: Vec2 = [A[1], l - A[0]]
      const r2: Vec2 = [l - A[3], A[2]]
      const d = norm(r1) >= norm(r2) ? r1 : r2
      if (norm(d) > 1e-9) lines.push({ dir: [d[0] / norm(d), d[1] / norm(d)], ev: l })
    }
  }

  const ellipse = Array.from({ length: ARC_N + 1 }, (_, i) => pt(apply(A, unitAt((i * 360) / ARC_N)))).join(' ')

  // strip plot
  const samples = Array.from({ length: 181 }, (_, i) => crossAv(A, i * 2))
  const ymax = Math.max(1, ...samples.map(Math.abs)) * 1.1
  const px = (d: number) => PL + (d / 360) * (PW - PL - PR)
  const py = (c: number) => PT + ((ymax - c) / (2 * ymax)) * (PH - PT - PB)
  const curve = samples.map((c, i) => `${px(i * 2).toFixed(1)},${py(c).toFixed(1)}`).join(' ')

  let status: string
  if (!Number.isFinite(turn)) status = 'Av = 0: this v is in the null space (lambda = 0)'
  else if (onLine) status = `on an eigen line: A v = ${fmt(lam)} v`
  else status = `v turned by ${fmt(turn)} degrees`

  const found = e.kind === 'real' ? lines.map((l) => `lambda ${fmt(l.ev)} along ${fmt(lineAngle(l.dir))} deg`).join('; ') || 'none' : 'none (complex eigenvalues)'

  return (
    <Widget title="Eigen-direction finder" id="m10a-finder" ref={anim.ref}>
      <MatrixPicker idPrefix="a" m={A} onChange={setA} />
      <Controls anim={anim} label="Sweep v around the circle">
        <Slider label="Angle of v" min={0} max={360} step={1} value={deg} onChange={setDeg} unit="deg" format={(x) => x.toFixed(0)} />
        <Toggle label="Reveal the eigen lines" checked={reveal} onChange={setReveal} />
      </Controls>
      <svg className="m10a-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The unit vector v at ${deg} degrees and its image A v. ${status}.`}>
        <line className="m10a-axis" x1={0} y1={OY} x2={W} y2={OY} />
        <line className="m10a-axis" x1={OX} y1={0} x2={OX} y2={H} />
        <circle className="m10a-ghost" cx={OX} cy={OY} r={U} />
        <polyline className="m10a-ellipse" points={ellipse} />
        {reveal &&
          lines.map((l, i) => (
            <line key={i} className={i === 0 ? 'm10a-eline1' : 'm10a-eline2'} x1={sx(-8 * l.dir[0])} y1={sy(-8 * l.dir[1])} x2={sx(8 * l.dir[0])} y2={sy(8 * l.dir[1])} />
          ))}
        <line className="m10a-link" x1={sx(v[0])} y1={sy(v[1])} x2={sx(Av[0])} y2={sy(Av[1])} />
        <Arrow to={Av} cls={onLine ? 'm10a-av on' : 'm10a-av'} />
        <Arrow to={v} cls="m10a-v" />
        <text className="t t-s m10a-lab" x={8} y={18}>{onLine ? 'eigen direction' : 'v turns'}</text>
      </svg>
      <svg className="m10a-svg" viewBox={`0 0 ${PW} ${PH}`} role="img" aria-label="The cross product of v and A v against the angle of v. Zero crossings are eigen directions.">
        <line className="m10a-axis" x1={PL} y1={py(0)} x2={PW - PR} y2={py(0)} />
        <polyline className="m10a-curve" points={curve} />
        <line className="m10a-cursor" x1={px(deg)} y1={PT} x2={px(deg)} y2={PH - PB} />
        <circle className={onLine ? 'm10a-dot on' : 'm10a-dot'} cx={px(deg)} cy={py(crossAv(A, deg))} r={5} />
        <text className="t t-s m10a-lab" x={PL} y={PH - 8} textAnchor="middle">0</text>
        <text className="t t-s m10a-lab" x={px(180)} y={PH - 8} textAnchor="middle">180</text>
        <text className="t t-s m10a-lab" x={PW - PR} y={PH - 8} textAnchor="end">360</text>
        <text className="t t-s m10a-lab" x={PL - 6} y={py(0) + 4} textAnchor="end">0</text>
        <text className="t t-s m10a-lab" x={PL + 4} y={PT + 10}>v × Av</text>
      </svg>
      <Readout live>
        <div className="m10a-pre">
          {`v = (${fmt(v[0])}, ${fmt(v[1])})   A v = (${fmt(Av[0])}, ${fmt(Av[1])})\n`}
          {`|A v| = ${fmt(len)}   v x A v = ${fmt(crossAv(A, deg))}\n`}
          {`${status}\n`}
          {reveal ? `eigen lines: ${found}` : 'eigen lines hidden: find where v x A v crosses zero'}
        </div>
      </Readout>
    </Widget>
  )
}
