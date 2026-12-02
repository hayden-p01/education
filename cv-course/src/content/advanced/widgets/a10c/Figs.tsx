import { Fig, useUid } from '../../../../components'

/** Autoregressive chain versus one joint denoiser over all frames. */
export function SeqModesFig() {
  const uid = useUid()
  const xs = [30, 118, 206, 294, 382]
  return (
    <Fig caption="Top: autoregressive generation. Each frame is produced from the frames before it, one after another. Bottom: full-sequence generation. One denoiser sees all frames at once and refines them together.">
      <div className="a10c">
        <svg viewBox="0 0 480 190" role="img" aria-label="Two rows of five frame boxes. Top row has arrows from each frame to the next. Bottom row sits inside one box labelled joint denoiser.">
          <defs>
            <marker id={`${uid}a`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L10 5 L0 10 z" className="sq-arrow" />
            </marker>
          </defs>
          <text className="sq-t" x={4} y={14}>autoregressive</text>
          {xs.map((x, i) => (
            <g key={i}>
              <rect className="sq-box" x={x} y={26} width={64} height={40} rx={5} />
              <text className="sq-t sq-c" x={x + 32} y={51} textAnchor="middle">x{i + 1}</text>
              {i < 4 && <line className="sq-line" x1={x + 64} y1={46} x2={xs[i + 1] - 2} y2={46} markerEnd={`url(#${uid}a)`} />}
            </g>
          ))}
          <text className="sq-t sq-m" x={4} y={92}>p(x_t | x_1 ... x_(t-1))</text>
          <text className="sq-t" x={4} y={122}>full-sequence</text>
          <rect className="sq-joint" x={20} y={130} width={440} height={54} rx={8} />
          {xs.map((x, i) => (
            <g key={i}>
              <rect className="sq-box sq-noisy" x={x} y={140} width={64} height={34} rx={5} />
              <text className="sq-t sq-c" x={x + 32} y={162} textAnchor="middle">x{i + 1}</text>
            </g>
          ))}
        </svg>
      </div>
    </Fig>
  )
}

/** FramePack: older frames get geometrically fewer tokens. */
export function PackFig() {
  const L = 400
  return (
    <Fig caption="Tokens per frame under FramePack with lambda = 2. The newest frame keeps all L_f tokens, the next keeps half, and so on, so the total stays below 2 L_f however many frames you keep.">
      <div className="a10c">
        <svg viewBox="0 0 500 170" role="img" aria-label="Horizontal bars halving in length for each older frame.">
          {Array.from({ length: 6 }, (_, j) => (
            <g key={j}>
              <text className="sq-t" x={4} y={22 + j * 25}>{j === 0 ? 'newest' : `${j} back`}</text>
              <rect className="sq-bar" x={70} y={9 + j * 25} width={Math.max(3, L / 2 ** j)} height={18} rx={3} />
              <text className="sq-t" x={70 + Math.max(3, L / 2 ** j) + 5} y={22 + j * 25}>{j === 0 ? 'L_f' : `L_f/${2 ** j}`}</text>
            </g>
          ))}
        </svg>
      </div>
    </Fig>
  )
}
