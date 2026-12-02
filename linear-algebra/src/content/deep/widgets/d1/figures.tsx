import { Fig, useUid } from '../../../../components'

/** Side view of a pinhole camera: similar triangles give y = f Y / Z. */
export function PinholeFig() {
  const uid = useUid()
  const O = [60, 100]
  const Pt = [400, 46]
  const px = 170
  const py = O[1] + ((Pt[1] - O[1]) * (px - O[0])) / (Pt[0] - O[0])
  return (
    <Fig
      caption={
        <>
          A side view of a pinhole camera. The pinhole O is the camera center. Light from the world point goes straight through O and hits the image plane at distance f behind it (drawn in front, which is equivalent and avoids the upside-down picture). The two triangles are similar, so y / f = Y / Z. Height is drawn upward here; in OpenCV axes y points down, and both flip together.
        </>
      }
    >
      <svg className="d1-fig" viewBox="0 0 480 200" role="img" aria-label="Pinhole camera side view. A ray from a world point at height Y and depth Z passes through the pinhole and meets the image plane at distance f at height y.">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="d1-ah" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        <line className="d1-axis" x1={20} y1={O[1]} x2={440} y2={O[1]} strokeDasharray="5 4" />
        <line className="d1-imgline" x1={px} y1={40} x2={px} y2={160} />
        <line className="d1-ray" x1={O[0]} y1={O[1]} x2={Pt[0]} y2={Pt[1]} />
        <line className="d1-brace" x1={Pt[0]} y1={O[1]} x2={Pt[0]} y2={Pt[1]} />
        <line className="d1-brace" x1={px} y1={O[1]} x2={px} y2={py} />
        <line className="d1-brace" x1={O[0]} y1={130} x2={px} y2={130} markerEnd={`url(#${uid}a)`} />
        <line className="d1-brace" x1={O[0]} y1={172} x2={Pt[0]} y2={172} markerEnd={`url(#${uid}a)`} />
        <circle className="d1-dot-heat" cx={O[0]} cy={O[1]} r={5} />
        <circle className="d1-dot" cx={Pt[0]} cy={Pt[1]} r={5} />
        <circle className="d1-dot" cx={px} cy={py} r={4} />
        <text className="d1-lab" x={24} y={86}>O</text>
        <text className="d1-lab" x={Pt[0] - 8} y={36}>point</text>
        <text className="d1-lab" x={Pt[0] + 8} y={78}>Y</text>
        <text className="d1-lab" x={px + 8} y={py + 22}>y</text>
        <text className="d1-lab" x={96} y={150}>f</text>
        <text className="d1-lab" x={230} y={192}>Z (depth)</text>
        <text className="d1-lab d1-lab-mute" x={px - 30} y={34}>image plane</text>
      </svg>
    </Fig>
  )
}

/** P = K [R | t] as four vectors joined by three maps. */
export function ChainFig() {
  const uid = useUid()
  const xs = [1, 134, 267, 400]
  const nodes = [
    ['X', 'world', 4],
    ['Xc', 'camera', 3],
    ['x', 'image', 3],
    ['(u, v)', 'pixels', 2],
  ]
  const arrows = ['[R | t]', 'K', 'divide by last']
  return (
    <Fig caption="The chain behind x ~ P X. The first map moves the point into camera axes, the second turns camera axes into pixel units, and the last one divides by the third entry. Only the divide is not linear, and it is where depth is thrown away.">
      <svg className="d1-fig" viewBox="0 0 480 110" role="img" aria-label="Chain of maps: world point X in homogeneous coordinates, then R and t to camera coordinates, then K to image coordinates, then divide by the last entry to get pixels u and v.">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="d1-ah" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        {nodes.map(([a, b], i) => (
          <g key={a}>
            <rect className="d1-node" x={xs[i]} y={30} width={79} height={50} rx={6} />
            <text className="d1-lab d1-lab-main" x={xs[i] + 39.5} y={52} textAnchor="middle">{a}</text>
            <text className="d1-lab d1-lab-mute" x={xs[i] + 39.5} y={71} textAnchor="middle">{b}</text>
          </g>
        ))}
        {arrows.map((a, i) => (
          <g key={a}>
            <line className="d1-brace" x1={xs[i] + 82} y1={55} x2={xs[i + 1] - 3} y2={55} markerEnd={`url(#${uid}a)`} />
            <text className="d1-lab" x={xs[i] + 79 + 26} y={i === 2 ? 22 : 44} textAnchor="middle">{a}</text>
          </g>
        ))}
        {nodes.map(([, b, n], i) => (
          <text key={b} className="d1-lab d1-lab-mute" x={xs[i] + 39.5} y={102} textAnchor="middle">{n} numbers</text>
        ))}
      </svg>
    </Fig>
  )
}
