import { Fig, useUid } from '../../../../components'
import '../../styles/a10e.css'

function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      <marker id={`${uid}a`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10z" className="ah" />
      </marker>
      <marker id={`${uid}h`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10z" className="ah-heat" />
      </marker>
    </defs>
  )
}

/** The closed loop: the action changes the next image. */
export function ClosedLoopFig() {
  const uid = useUid()
  const boxes = [
    { x: 8, label: 'camera', cls: 's-box' },
    { x: 134, label: 'policy', cls: 's-acc' },
    { x: 260, label: 'robot arm', cls: 's-box' },
    { x: 386, label: 'shelf scene', cls: 's-box' },
  ]
  return (
    <Fig caption="The loop of an embodied agent. Each box adds delay, and the last arrow is what makes the input depend on the output. A classifier has no such arrow.">
      <svg className="e-svg" viewBox="0 0 480 140" role="img" aria-label="Loop from camera to policy to robot arm to scene and back to the camera">
        <Defs uid={uid} />
        {boxes.map((b) => (
          <g key={b.label}>
            <rect className={b.cls} x={b.x} y={20} width={86} height={44} rx={8} />
            <text className="t mid" x={b.x + 43} y={46} textAnchor="middle">{b.label}</text>
          </g>
        ))}
        {[94, 220, 346].map((x) => (
          <line key={x} className="s-line" x1={x} x2={x + 38} y1={42} y2={42} markerEnd={`url(#${uid}a)`} />
        ))}
        <text className="t-s t" x={113} y={14} textAnchor="middle">d frames</text>
        <path className="s-lineheat" d="M429 64 L429 112 L51 112 L51 66" fill="none" markerEnd={`url(#${uid}h)`} />
        <text className="t t-heat" x={240} y={130} textAnchor="middle">the action changes the next image</text>
      </svg>
    </Fig>
  )
}

/** Action chunking with temporal ensembling. */
export function ChunkingFig() {
  const uid = useUid()
  const X = 90
  const w = 52
  const rows = [
    { y: 28, from: 0, label: 'chunk at t=0' },
    { y: 56, from: 1, label: 'chunk at t=1' },
    { y: 84, from: 2, label: 'chunk at t=2' },
  ]
  return (
    <Fig caption="Chunks of k = 4 actions, one new chunk per step. At step 2 three chunks overlap, and temporal ensembling executes their weighted average. Without chunking the policy makes 6 independent decisions here; with chunks of 4 and one decision per chunk it makes 2.">
      <svg className="e-svg" viewBox="0 0 480 150" role="img" aria-label="Three overlapping chunks of four actions over six time steps and the averaged executed action">
        <Defs uid={uid} />
        {[0, 1, 2, 3, 4, 5].map((t) => (
          <text key={t} className="t t-s" x={X + t * w + w / 2} y={14} textAnchor="middle">{t}</text>
        ))}
        {rows.map((r) => (
          <g key={r.label}>
            <text className="t t-s" x={4} y={r.y + 17}>{r.label.replace('chunk at ', '')}</text>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} className={r.from + i === 2 ? 's-heat' : 's-acc'} x={X + (r.from + i) * w + 2} y={r.y} width={w - 4} height={22} rx={4} />
            ))}
          </g>
        ))}
        <line className="s-grid" x1={X + 2 * w} x2={X + 3 * w} y1={114} y2={114} />
        <rect className="s-ok" x={X + 2 * w + 2} y={116} width={w - 4} height={22} rx={4} />
        <text className="t t-s" x={4} y={132}>run</text>
        <text className="t" x={X + 2.5 * w} y={131} textAnchor="middle">avg</text>
      </svg>
    </Fig>
  )
}

/** Video generation as policy: frames first, then actions from consecutive frames. */
export function VideoPolicyFig() {
  const uid = useUid()
  return (
    <Fig caption="A video policy, as in UniPi. The video model proposes future frames for a goal. A second, small model reads each pair of consecutive frames and says which action links them.">
      <svg className="e-svg" viewBox="0 0 480 190" role="img" aria-label="Image and goal text go into a video model, which makes four frames; an inverse dynamics model turns frame pairs into actions">
        <Defs uid={uid} />
        <rect className="s-box" x={6} y={20} width={96} height={40} rx={8} />
        <text className="t" x={54} y={44} textAnchor="middle">image + goal</text>
        <line className="s-line" x1={102} x2={128} y1={40} y2={40} markerEnd={`url(#${uid}a)`} />
        <rect className="s-acc" x={130} y={20} width={96} height={40} rx={8} />
        <text className="t" x={178} y={44} textAnchor="middle">video model</text>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect className="s-panel" x={250 + i * 56} y={14} width={46} height={52} rx={4} />
            <circle className="s-accf" cx={262 + i * 10 + i * 56} cy={40 - i * 4} r={4} />
            <text className="t t-s" x={273 + i * 56} y={80} textAnchor="middle">f{i + 1}</text>
          </g>
        ))}
        <line className="s-line" x1={226} x2={248} y1={40} y2={40} markerEnd={`url(#${uid}a)`} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <line className="s-dash s-line" x1={296 + i * 56 - 4} x2={296 + i * 56 + 16} y1={90} y2={118} />
            <rect className="s-heat" x={266 + i * 56} y={120} width={52} height={26} rx={5} />
            <text className="t" x={292 + i * 56} y={138} textAnchor="middle">a{i + 1}</text>
          </g>
        ))}
        <text className="t t-s" x={6} y={134}>inverse dynamics:</text>
        <text className="t t-s" x={6} y={150}>(f_i, f_i+1) to a_i</text>
        <text className="t t-s" x={240} y={180}>actions executed, then re-plan</text>
      </svg>
    </Fig>
  )
}
