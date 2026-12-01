import { Controls, Readout, Select, Widget, useAnimation } from '../../../components'
import { NUM_FRAMES, OBJECTS, RUNGS, RUNG_LABEL, SCENE_H, SCENE_W, boxOf, describeRung, keypointsOf, posAt, type Obj, type Rung } from './m00ladder'

const FILL = ['s-acc', 's-heat', 's-ok']
const SOLID = ['s-accf', 's-heatf', 's-okf']
const TXT = ['t-acc', 't-heat', '']

/** Table depth (m) at image row y: 3.0 at the horizon (y = 215), 0.7 at the bottom edge. */
const TABLE_TOP = 215
const tableDepth = (y: number) => 3.0 - (2.3 * (y - TABLE_TOP)) / (SCENE_H - TABLE_TOP)
/** Opacity for a depth in meters: near is strong, far is faint. */
const depthOpacity = (z: number) => 0.12 + 0.83 * (1 - (z - 0.7) / 2.4)

function Shape({ o, cx, cy, cls, opacity, noGlow }: { o: Obj; cx: number; cy: number; cls: string; opacity?: number; noGlow?: boolean }) {
  const common = { className: cls, opacity, style: noGlow ? { filter: 'none' } : undefined }
  if (o.shape === 'circle') return <circle {...common} cx={cx} cy={cy} r={o.w / 2} />
  return <rect {...common} x={cx - o.w / 2} y={cy - o.h / 2} width={o.w} height={o.h} rx={o.shape === 'round' ? 16 : 3} />
}

function Scene({ rung }: { rung: Rung }) {
  const bands = Array.from({ length: 24 }, (_, i) => TABLE_TOP + ((SCENE_H - TABLE_TOP) * i) / 24)
  const bandH = (SCENE_H - TABLE_TOP) / 24
  return (
    <>
      <rect className="s-panel" x={0} y={0} width={SCENE_W} height={SCENE_H} />
      {rung === 'depth' ? (
        <g>
          {bands.map((y) => (
            <rect key={y} className="s-accf" style={{ filter: 'none', stroke: 'none' }} opacity={depthOpacity(tableDepth(y + bandH / 2)) * 0.55} x={0} y={y} width={SCENE_W} height={bandH + 0.5} />
          ))}
          {OBJECTS.map((o) => (
            <Shape key={o.id} o={o} cx={o.cx} cy={o.cy} cls="s-accf" opacity={depthOpacity(o.depth)} />
          ))}
        </g>
      ) : (
        <g>
          <rect className="s-box" x={0} y={TABLE_TOP} width={SCENE_W} height={SCENE_H - TABLE_TOP} opacity={0.6} />
          {OBJECTS.map((o, i) => {
            if (rung === 'tracks') return null
            const filled = rung === 'masks'
            return filled ? (
              <Shape key={o.id} o={o} cx={o.cx} cy={o.cy} cls={SOLID[i]} opacity={0.55} noGlow />
            ) : (
              <Shape key={o.id} o={o} cx={o.cx} cy={o.cy} cls="s-box" />
            )
          })}
        </g>
      )}
      {rung === 'label' && (
        <g>
          <rect className="s-acc" x={14} y={14} width={SCENE_W - 28} height={SCENE_H - 28} rx={6} style={{ fill: 'none' }} />
          <text className="t t-h t-acc" x={30} y={50}>tabletop scene</text>
          {[['tabletop', 0.87], ['kitchen', 0.09], ['outdoor', 0.04]].map(([n, p], i) => (
            <g key={n as string}>
              <text className="t t-s" x={30} y={78 + i * 20}>{n as string}</text>
              <rect className={i === 0 ? 's-accf' : 's-mute'} x={100} y={69 + i * 20} width={(p as number) * 220} height={10} rx={2} style={{ filter: 'none' }} />
              <text className="t t-s" x={106 + (p as number) * 220} y={78 + i * 20}>{(p as number).toFixed(2)}</text>
            </g>
          ))}
        </g>
      )}
      {rung === 'boxes' &&
        OBJECTS.map((o, i) => {
          const [x1, y1, x2, y2] = boxOf(o)
          return (
            <g key={o.id}>
              <rect className="s-acc" style={{ fill: 'none' }} x={x1 - 4} y={y1 - 4} width={x2 - x1 + 8} height={y2 - y1 + 8} rx={2} />
              <rect className={SOLID[0]} style={{ filter: 'none' }} x={x1 - 4} y={y1 - 22} width={78} height={18} rx={2} />
              <text className="t t-on t-b" x={x1} y={y1 - 9}>{o.name} {o.score.toFixed(2)}</text>
              <text className="t t-s" x={x1 - 4} y={y2 + 18}>({Math.round(x1 - 4)}, {Math.round(y1 - 4)}, {Math.round(x2 + 4)}, {Math.round(y2 + 4)})</text>
              {i < 0 && null}
            </g>
          )
        })}
      {rung === 'keypoints' &&
        OBJECTS.map((o) => {
          const k = keypointsOf(o)
          const ring = o.shape === 'circle' ? [1, 2, 3, 4] : [0, 1, 3, 2]
          return (
            <g key={o.id}>
              <polygon className="s-lineheat" points={ring.map((j) => `${k[j][0]},${k[j][1]}`).join(' ')} />
              {o.shape === 'circle' && k.slice(1).map((p, j) => <line key={j} className="s-lineheat" x1={k[0][0]} y1={k[0][1]} x2={p[0]} y2={p[1]} />)}
              {k.map((p, j) => (
                <g key={j}>
                  <circle className={p[2] === 2 ? 's-heatf' : 's-pend'} cx={p[0]} cy={p[1]} r={5} />
                  <text className="t t-s" x={p[0] + 8} y={p[1] - 6}>{j}</text>
                </g>
              ))}
            </g>
          )
        })}
      {rung === 'depth' &&
        OBJECTS.map((o) => (
          <text key={o.id} className="t t-b t-on" x={o.cx} y={o.cy + 4} textAnchor="middle">
            {o.depth.toFixed(1)} m
          </text>
        ))}
      {rung === 'tracks' &&
        OBJECTS.map((o, i) => {
          const frames = Array.from({ length: NUM_FRAMES }, (_, f) => posAt(o, f))
          return (
            <g key={o.id}>
              {frames.map((p, f) => (
                <Shape key={f} o={o} cx={p.cx} cy={p.cy} cls={f === NUM_FRAMES - 1 ? FILL[i] : 's-box'} opacity={f === NUM_FRAMES - 1 ? 0.85 : 0.18 + 0.15 * f} />
              ))}
              <polyline className="s-dash s-line" style={{ stroke: 'var(--fg)' }} points={frames.map((p) => `${p.cx},${p.cy}`).join(' ')} />
              {frames.map((p, f) => (
                <circle key={f} className={SOLID[i]} style={{ filter: 'none' }} cx={p.cx} cy={p.cy} r={3} />
              ))}
              <text className={`t t-b ${TXT[i]}`} x={frames[NUM_FRAMES - 1].cx - 14} y={boxOf(o, NUM_FRAMES - 1)[3] + 18}>id {o.id}</text>
            </g>
          )
        })}
      {rung === 'depth' && (
        <g>
          <text className="t t-s" x={SCENE_W - 150} y={24}>near</text>
          <text className="t t-s end" x={SCENE_W - 14} y={24}>far</text>
          <defs>
            <linearGradient id="m00-depth-grad" x1="0" x2="1">
              <stop offset="0" stopColor="var(--accent)" stopOpacity={0.95} />
              <stop offset="1" stopColor="var(--accent)" stopOpacity={0.12} />
            </linearGradient>
          </defs>
          <rect x={SCENE_W - 150} y={30} width={136} height={8} fill="url(#m00-depth-grad)" stroke="var(--line)" />
        </g>
      )}
    </>
  )
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

export function TaskLadder() {
  const anim = useAnimation({
    steps: RUNGS.length - 1,
    intervalMs: 1600,
    autoplay: false,
    initial: 0,
    hold: 2,
    onFrame: (t) => {
      const r = RUNGS[t]
      const d = describeRung(r)
      return `<b>Rung ${t + 1} of ${RUNGS.length}: ${r}</b><br>${esc(d.shape)}<br>example: ${esc(d.example)}<br>numbers returned: <b>${d.numbers.toLocaleString('en-US')}</b> · labeling: ${esc(d.cost)}`
    },
  })
  const rung = RUNGS[anim.t]
  return (
    <Widget title="Task ladder explorer" id="task-ladder" ref={anim.ref}>
      <Controls anim={anim} label="Task ladder controls" showBack>
        <Select<Rung> label="Output" value={rung} options={RUNGS.map((r) => ({ value: r, label: RUNG_LABEL[r] }))} onChange={(r) => anim.goto(RUNGS.indexOf(r))} />
      </Controls>
      <svg viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} role="img" aria-label={`One synthetic tabletop scene with a cup, a box and a ball, annotated for the ${rung} task.`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        <Scene rung={rung} />
      </svg>
      <Readout ref={anim.readout} live />
    </Widget>
  )
}
