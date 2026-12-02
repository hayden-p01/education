import { useEffect, useMemo, useRef, useState } from 'react'
import { Controls, Readout, Select, Widget, fmt, useAnimation, useUid, type Vec2 } from '../../../../components'
import { Handle } from './Handle'
import { contourPath, dwF, dwGdRun, dwNewtonRun } from './m16aMath'

const W = 480
const H = 300
const S = 120
const sx = (x: number) => W / 2 + S * x
const sy = (y: number) => H / 2 - S * y
const BOX: [number, number, number, number] = [-2, 2, -1.25, 1.25]
const LEVELS = [-0.03, 0.05, 0.15, 0.25, 0.4, 0.7, 1.1, 1.8, 3]
const FRAMES = 8

const PRESETS: { value: string; label: string; p: Vec2 }[] = [
  { value: 'between', label: 'between the wells (0.3, 0.5)', p: [0.3, 0.5] },
  { value: 'near', label: 'near the right well (1.4, 0.3)', p: [1.4, 0.3] },
  { value: 'far', label: 'far left (−1.8, 0.9)', p: [-1.8, 0.9] },
]

type Method = 'newton' | 'gd'

/** Pure Newton steps versus gradient steps on the double well: where each one ends, and when a Newton step points uphill. */
export function NewtonTrap() {
  const [preset, setPreset] = useState('between')
  const [start, setStart] = useState<Vec2>(PRESETS[0].p)
  const [method, setMethod] = useState<Method>('newton')
  const svgRef = useRef<SVGSVGElement>(null)
  const uid = useUid()

  const anim = useAnimation({ steps: FRAMES, intervalMs: 600, hold: 3, onFrame: () => undefined })
  const { refresh } = anim
  useEffect(() => refresh(), [start, method, refresh])
  const t = anim.t

  const lines = useMemo(() => LEVELS.map((c) => contourPath(dwF, BOX, 80, c, sx, sy)), [])
  const nt = useMemo(() => dwNewtonRun(start, FRAMES), [start])
  const gd = useMemo(() => dwGdRun(start, FRAMES), [start])
  const pts: Vec2[] = method === 'newton' ? nt.map((r) => r.p) : gd
  const cur = nt[Math.min(t, FRAMES)]
  const here = pts[Math.min(t, FRAMES)]
  const f = dwF(here[0], here[1])
  const clamp = (x: number, y: number): Vec2 => [Math.max(-1.95, Math.min(1.95, Math.round(x * 100) / 100)), Math.max(-1.2, Math.min(1.2, Math.round(y * 100) / 100))]
  const setPt = (q: Vec2) => {
    setStart(q)
    setPreset('custom')
  }
  const kindText = (k: string) => (k === 'bowl' ? 'bowl' : k === 'saddle' ? 'SADDLE (indefinite)' : 'flat or ridge')

  return (
    <Widget title="Newton on a double well" id="m16a-newton-trap" ref={anim.ref}>
      <Controls anim={anim} label="Advance the iterations">
        <Select
          label="Start"
          value={preset}
          options={[...PRESETS.map((q) => ({ value: q.value, label: q.label })), { value: 'custom', label: 'custom (dragged)' }]}
          onChange={(v) => {
            const q = PRESETS.find((r) => r.value === v)
            if (q) {
              setStart(q.p)
              setPreset(v)
            }
          }}
        />
        <Select
          label="Method"
          value={method}
          options={[
            { value: 'newton', label: 'pure Newton' },
            { value: 'gd', label: 'gradient descent, step 0.2' },
          ]}
          onChange={setMethod}
        />
      </Controls>
      <svg
        ref={svgRef}
        className="m16a-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Contours of a double-well function with a saddle at the origin. After ${t} iterations of ${method === 'newton' ? 'Newton' : 'gradient descent'} the point is at (${fmt(here[0])}, ${fmt(here[1])}) with f = ${fmt(f, 3)}.`}
      >
        <defs>
          <clipPath id={`${uid}tc`}>
            <rect x={0} y={0} width={W} height={H} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${uid}tc)`}>
          {lines.map((d, i) => (
            <path key={i} className="m16a-lvl" d={d} />
          ))}
          {pts.slice(0, t + 1).map((q, i) => {
            if (i === 0) return null
            const prev = pts[i - 1]
            const bad = method === 'newton' && nt[i - 1].uphill === true
            return <line key={i} className={bad ? 'm16a-seg m16a-seg-bad' : 'm16a-seg'} x1={sx(prev[0])} y1={sy(prev[1])} x2={sx(q[0])} y2={sy(q[1])} />
          })}
          {pts.slice(0, t + 1).map((q, i) => (
            <circle key={i} className={method === 'newton' && nt[i].kind !== 'bowl' ? 'm16a-it m16a-it-bad' : 'm16a-it'} cx={sx(q[0])} cy={sy(q[1])} r={i === t ? 5 : 3} />
          ))}
        </g>
        <Handle
          svgRef={svgRef}
          cx={sx(start[0])}
          cy={sy(start[1])}
          label="the start point"
          valueText={`x ${fmt(start[0])}, y ${fmt(start[1])}`}
          tone="a"
          onDrag={(x, y) => setPt(clamp((x - W / 2) / S, (H / 2 - y) / S))}
          onNudge={(dx, dy) => setPt(clamp(start[0] + dx / S, start[1] - dy / S))}
        />
      </svg>
      <Readout live>
        <div className="m16a-pre">
          {`iteration ${t}: point (${fmt(here[0], 3)}, ${fmt(here[1], 3)}), f = ${fmt(f, 4)}\n`}
          {method === 'newton'
            ? `H here: eigenvalues ${fmt(cur.values[0], 3)} and ${fmt(cur.values[1], 3)}, ${kindText(cur.kind)}\n` +
              `next Newton step: ${cur.uphill === null ? 'none (H singular)' : cur.uphill ? 'UPHILL (gradient · step > 0)' : 'downhill'}`
            : `gradient descent ignores H; the saddle at (0, 0) has f = 0.25 and the wells have f = −0.032`}
        </div>
      </Readout>
    </Widget>
  )
}
