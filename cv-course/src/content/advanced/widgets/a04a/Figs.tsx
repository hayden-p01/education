import { Fig, useUid } from '../../../../components'
import { SignedPanel } from './Signed'
import { lift, makeInput, rot90 } from './equivariance'
import './figs.css'

function Box({ x, y, label, dot, w = 70, h = 46 }: { x: number; y: number; label: string; dot: number; w?: number; h?: number }) {
  return (
    <g>
      <text className="t t-s mid" x={x + w / 2} y={y - 6}>{label}</text>
      <rect className="g-box" x={x} y={y} width={w} height={h} />
      <circle className="g-dot" cx={x + dot * w} cy={y + h / 2} r={6} />
    </g>
  )
}

/** The commuting square of equivariance and the triangle of invariance. */
export function CommutingFig() {
  const uid = useUid()
  const arrow = `url(#${uid}a)`
  return (
    <Fig caption={<>Left, equivariance: moving the input and then applying the layer gives the same result as applying the layer and then moving the output. The two paths from <b>x</b> to the bottom-right box agree. Right, invariance: the output does not move at all, whatever <b>T</b> does to the input. The dot stands for where a feature sits.</>}>
      <svg viewBox="0 0 480 200" role="img" aria-label="A commuting square for equivariance and a triangle for invariance">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path className="ah-acc" d="M0 0L8 4L0 8z" /></marker>
        </defs>
        <text className="t t-b" x={10} y={14}>equivariant</text>
        <Box x={10} y={40} label="x" dot={0.25} />
        <Box x={150} y={40} label="layer(x)" dot={0.25} />
        <Box x={10} y={130} label="T x" dot={0.75} />
        <Box x={150} y={130} label="layer(T x) = T layer(x)" dot={0.75} w={70} />
        <line className="g-arrow" x1={82} x2={146} y1={63} y2={63} markerEnd={arrow} />
        <line className="g-arrow" x1={82} x2={146} y1={153} y2={153} markerEnd={arrow} />
        <line className="g-arrow" x1={45} x2={45} y1={88} y2={126} markerEnd={arrow} />
        <line className="g-arrow" x1={185} x2={185} y1={88} y2={126} markerEnd={arrow} />
        <text className="t t-s" x={114} y={57} textAnchor="middle">layer</text>
        <text className="t t-s" x={114} y={147} textAnchor="middle">layer</text>
        <text className="t t-s" x={52} y={112}>T</text>
        <text className="t t-s" x={192} y={112}>T</text>
        <text className="t t-b" x={270} y={14}>invariant</text>
        <Box x={270} y={40} label="x" dot={0.25} />
        <Box x={270} y={130} label="T x" dot={0.75} />
        <Box x={400} y={85} label="output y" dot={0.5} w={70} />
        <line className="g-arrow" x1={342} x2={396} y1={70} y2={98} markerEnd={arrow} />
        <line className="g-arrow" x1={342} x2={396} y1={150} y2={122} markerEnd={arrow} />
        <text className="t t-s" x={345} y={178}>same y for both</text>
      </svg>
    </Fig>
  )
}

const F = 'M0 0H26V8H9V17H21V25H9V40H0Z'

/** C4 and a mirror acting on an asymmetric glyph. */
export function GroupFig() {
  const uid = useUid()
  const items = [
    { name: 'identity', tf: '', sub: 'r⁰' },
    { name: 'turn 90°', tf: 'rotate(90 20 20)', sub: 'r' },
    { name: 'turn 180°', tf: 'rotate(180 20 20)', sub: 'r²' },
    { name: 'turn 270°', tf: 'rotate(270 20 20)', sub: 'r³' },
    { name: 'mirror', tf: 'translate(40 0) scale(-1 1)', sub: 'm' },
  ]
  return (
    <Fig caption={<>The glyph F has no symmetry of its own, so each of the four turns gives a different picture. Composing two turns gives another turn (r then r is r&sup2;), and four turns bring it back (r&sup4; = identity). That closed set of four is the group <b>C4</b>. Adding the mirror m gives eight pictures, the group <b>D4</b>.</>}>
      <svg viewBox="0 0 480 130" role="img" aria-label="An F glyph turned by 0, 90, 180 and 270 degrees and mirrored">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path className="ah-acc" d="M0 0L8 4L0 8z" /></marker>
        </defs>
        {items.map((it, i) => {
          const x = 14 + i * 94
          return (
            <g key={it.name}>
              <rect className="g-box" x={x - 6} y={30} width={52} height={52} />
              <g transform={`translate(${x} ${36})`}><path className="g-glyph" d={F} transform={it.tf} /></g>
              <text className="t t-s" x={x + 20} y={22} textAnchor="middle">{it.sub}</text>
              <text className="t t-s" x={x + 20} y={104} textAnchor="middle">{it.name}</text>
              {i < 3 && <line className="g-arrow" x1={x + 48} x2={x + 86} y1={56} y2={56} markerEnd={`url(#${uid}a)`} />}
            </g>
          )
        })}
      </svg>
    </Fig>
  )
}

/** A scalar, a vector and an orientation field under a 90 degree rotation of the image. */
export function FeatureTypesFig() {
  const uid = useUid()
  const cols = [
    { name: 'scalar', note: 'moves, value stays' },
    { name: 'vector', note: 'moves and turns' },
    { name: 'orientation channels', note: 'moves, channel shifts' },
  ]
  return (
    <Fig caption={<>The same 90 degree clockwise turn of the image, seen by three kinds of feature. A scalar (brightness, a blob score) only changes position. A vector (a gradient or flow arrow) changes position <i>and</i> turns with the image. An orientation field with four channels changes position and the lit channel moves to the next slot. An equivariant layer has to say which kind each feature map is.</>}>
      <svg viewBox="0 0 480 220" role="img" aria-label="Three kinds of feature before and after a quarter turn of the image">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path className="ah-heat" d="M0 0L8 4L0 8z" /></marker>
        </defs>
        {cols.map((c, i) => {
          const x = 10 + i * 160
          return (
            <g key={c.name}>
              <text className="t t-s" x={x} y={12}>{c.name}</text>
              {[0, 1].map((r) => {
                const px = x + r * 74
                const cx = px + 52 - 0 // item position inside the 60 box
                return (
                  <g key={r}>
                    <rect className="g-box" x={px} y={20} width={64} height={64} />
                    {i === 0 && <circle className="g-blob" cx={cx - 10} cy={r === 0 ? 38 : 66} r={9} />}
                    {i === 1 && <line className="g-vec" x1={r === 0 ? cx - 34 : cx - 10} x2={r === 0 ? cx - 8 : cx - 10} y1={r === 0 ? 38 : 46} y2={r === 0 ? 38 : 78} markerEnd={`url(#${uid}a)`} />}
                    {i === 2 && <circle className="g-blob" cx={cx - 10} cy={r === 0 ? 38 : 66} r={9} />}
                    {i === 2 && (
                      <g>
                        {[0, 1, 2, 3].map((ch) => <rect key={ch} className={ch === (r === 0 ? 0 : 1) ? 'g-ch g-ch-on' : 'g-ch'} x={px + ch * 16} y={92} width={14} height={14} />)}
                      </g>
                    )}
                  </g>
                )
              })}
              <text className="t t-s" x={x} y={134}>before</text>
              <text className="t t-s" x={x + 74} y={134}>after</text>
              <text className="t t-s" x={x} y={158}>{c.note}</text>
            </g>
          )
        })}
      </svg>
    </Fig>
  )
}

/** Real C4 feature maps: rotating the input rotates each map and shifts the orientation axis. */
export function RotationAxisFig() {
  const x = makeInput()
  const a = lift(x)
  const b = lift(rot90(x))
  const cell = 3
  const P = 16 * cell
  const sc = Math.max(...a.flatMap((g) => g.flat().map(Math.abs)))
  const X = (i: number) => 86 + i * 66
  return (
    <Fig caption={<>Computed with the lifting layer of the equivariance checker below (one 3 by 3 kernel, four rotated copies). Top: the input and its four orientation maps. Bottom: the input turned by 90 degrees and its maps. Every bottom map is a turned copy of a top map, but the map for rotation r comes from the top map for rotation r - 1: the stack shifts along the rotation axis.</>}>
      <svg viewBox="0 0 480 190" role="img" aria-label="Four orientation maps for an input and for the input rotated by 90 degrees; the maps rotate and shift by one channel">
        <text className="t t-s" x={8} y={11}>input</text>
        <SignedPanel values={x.flat()} cols={16} x={8} y={18} cell={cell} scale={1} />
        {a.map((g, i) => (
          <g key={i}>
            <text className="t t-s" x={X(i)} y={11}>rot {i * 90}</text>
            <SignedPanel values={g.flat()} cols={16} x={X(i)} y={18} cell={cell} scale={sc} />
          </g>
        ))}
        <text className="t t-s" x={8} y={105}>turned</text>
        <SignedPanel values={rot90(x).flat()} cols={16} x={8} y={112} cell={cell} scale={1} />
        {b.map((g, i) => (
          <g key={i}>
            <text className="t t-s" x={X(i)} y={105}>rot {i * 90}</text>
            <SignedPanel values={g.flat()} cols={16} x={X(i)} y={112} cell={cell} scale={sc} />
            <text className="t t-s" x={X(i)} y={112 + P + 14}>from {((i + 3) % 4) * 90}</text>
          </g>
        ))}
      </svg>
    </Fig>
  )
}
