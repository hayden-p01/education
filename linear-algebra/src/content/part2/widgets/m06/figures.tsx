import { Fig, fmt, rng, useUid } from '../../../../components'
import { ccorrNormed } from './m06Math'

const rad = (d: number) => (d * Math.PI) / 180

/** Three panels with the same a: b at an acute, a right and an obtuse angle, with the shadow of b on a. */
export function ThreeSigns() {
  const uid = useUid()
  const angles = [50, 90, 130]
  const names = ['acute', 'right angle', 'obtuse']
  const aLen = 80
  const bLen = 70
  const unit = 40 // px per length unit: a has length 2, b has length 1.75
  return (
    <Fig caption="The same a (cyan) with b (magenta) at three angles. The green segment is the shadow of b on the line through a, with a sign: forward along a is positive, backward is negative. The dot product is the length of a times that signed shadow.">
      <svg className="m06-fig" viewBox="0 0 480 180" role="img" aria-label="Three panels. With an acute angle the shadow of b on a points the same way as a and a·b is +2.25. At a right angle the shadow is a point and a·b is 0. With an obtuse angle the shadow points backward and a·b is -2.25.">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="m06-ah-a" d="M0,0 L10,5 L0,10 z" />
          </marker>
          <marker id={`${uid}b`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="m06-ah-b" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        {angles.map((deg, i) => {
          const ox = 60 + 160 * i
          const oy = 125
          const bx = ox + bLen * Math.cos(rad(deg))
          const by = oy - bLen * Math.sin(rad(deg))
          const dp = ((aLen * bLen * Math.cos(rad(deg))) / (unit * unit)).toFixed(2)
          const signed = Math.abs(Number(dp)) < 0.005 ? '0.00' : Number(dp) > 0 ? `+${dp}` : dp
          return (
            <g key={deg}>
              <line className="m06-resid" x1={bx} y1={by} x2={bx} y2={oy} />
              <line className="m06-arrow-a" x1={ox} y1={oy} x2={ox + aLen} y2={oy} markerEnd={`url(#${uid}a)`} />
              <line className="m06-arrow-p m06-shadow" x1={ox} y1={oy} x2={bx} y2={oy} />
              <circle className="m06-foot" cx={bx} cy={oy} r={3.5} />
              <line className="m06-arrow-b" x1={ox} y1={oy} x2={bx} y2={by} markerEnd={`url(#${uid}b)`} />
              <text className="m06-lab m06-lab-a" x={ox + aLen - 6} y={oy + 18} textAnchor="middle">
                a
              </text>
              <text className="m06-lab m06-lab-b" x={bx + (deg === 130 ? -10 : 10)} y={by - 6} textAnchor="middle">
                b
              </text>
              <text className="m06-tick" x={ox + 25} y={22} textAnchor="middle">
                {names[i]}
              </text>
              <text className="m06-tick" x={ox + 25} y={165} textAnchor="middle">
                {`a·b = ${signed}`}
              </text>
            </g>
          )
        })}
      </svg>
    </Fig>
  )
}

/** Level sets of w^T x: parallel lines in the plane, stacked planes in space. */
export function LevelSets() {
  const uid = useUid()
  const k = 50
  const ox = 110
  const oy = 135
  const w = [2, 1]
  const nw = Math.hypot(w[0], w[1])
  const d = [-w[1] / nw, w[0] / nw]
  const levels = [-1, 0, 1, 2]
  const pt = (m: number[]) => [ox + m[0] * k, oy - m[1] * k]
  const planeY = (c: number) => 205 - 38 * (c + 1)
  return (
    <Fig caption="Left: in the plane, the sets where wᵀx equals −1, 0, 1, 2 are parallel lines perpendicular to w, 1/‖w‖ apart. Right: in space the same idea gives stacked planes, and w still points across them.">
      <svg className="m06-fig" viewBox="0 0 480 250" role="img" aria-label="Left, an arrow w = (2, 1) with four parallel lines perpendicular to it at values -1, 0, 1 and 2. Right, four stacked planes at the same values with an arrow w pointing up through them.">
        <defs>
          <clipPath id={`${uid}c`}>
            <rect x={5} y={25} width={225} height={190} />
          </clipPath>
          <marker id={`${uid}a`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path className="m06-ah-a" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        <text className="m06-tick" x={118} y={18} textAnchor="middle">
          in the plane
        </text>
        <g clipPath={`url(#${uid}c)`}>
          {levels.map((c) => {
            const q = [(c * w[0]) / (nw * nw), (c * w[1]) / (nw * nw)]
            const [x1, y1] = pt([q[0] - 4 * d[0], q[1] - 4 * d[1]])
            const [x2, y2] = pt([q[0] + 4 * d[0], q[1] + 4 * d[1]])
            return <line key={c} className={c === 0 ? 'm06-level m06-level0' : 'm06-level'} x1={x1} y1={y1} x2={x2} y2={y2} />
          })}
          <line className="m06-arrow-a" x1={ox} y1={oy} x2={pt(w)[0]} y2={pt(w)[1]} markerEnd={`url(#${uid}a)`} />
        </g>
        {levels.map((c) => {
          const q = [(c * w[0]) / (nw * nw) + 1.7 * d[0], (c * w[1]) / (nw * nw) + 1.7 * d[1]]
          const [x, y] = pt(q)
          return (
            <text key={c} className="m06-tick" x={x} y={y + 4} textAnchor="middle">
              {c}
            </text>
          )
        })}
        <text className="m06-lab m06-lab-a" x={pt(w)[0] + 16} y={pt(w)[1] + 16} textAnchor="middle">
          w
        </text>
        <text className="m06-tick" x={118} y={238} textAnchor="middle">
          spacing 1/‖w‖ = 0.45
        </text>
        <text className="m06-tick" x={365} y={18} textAnchor="middle">
          in space
        </text>
        {levels.map((c) => {
          const y = planeY(c)
          return (
            <g key={c}>
              <polygon className={c === 0 ? 'm06-plane m06-plane0' : 'm06-plane'} points={`300,${y} 410,${y} 440,${y - 30} 330,${y - 30}`} />
              <text className="m06-tick" x={290} y={y - 8} textAnchor="end">
                {c}
              </text>
            </g>
          )
        })}
        <line className="m06-arrow-a" x1={462} y1={200} x2={462} y2={45} markerEnd={`url(#${uid}a)`} />
        <text className="m06-lab m06-lab-a" x={462} y={34} textAnchor="middle">
          w
        </text>
      </svg>
    </Fig>
  )
}

// ---- template matching figure
const IMG_N = 12
const TPL_N = 4
const TPL_AT = { x: 6, y: 3 }
const image: number[][] = (() => {
  const r = rng(7)
  return Array.from({ length: IMG_N }, () => Array.from({ length: IMG_N }, () => 0.25 + 0.75 * r()))
})()
const template = image.slice(TPL_AT.y, TPL_AT.y + TPL_N).map((row) => row.slice(TPL_AT.x, TPL_AT.x + TPL_N))
const scores = ccorrNormed(image, template)
const flat = scores.flat()
const TEMPLATE_MIN = Math.min(...flat)
const peak = (() => {
  let best = { x: 0, y: 0, v: -1 }
  scores.forEach((row, y) => row.forEach((v, x) => v > best.v && (best = { x, y, v })))
  return best
})()

/** A template, an image and the map of normalized correlation (cosine) scores. */
export function TemplateMatchFig() {
  const c1 = 13
  const c2 = 15
  const lo = TEMPLATE_MIN
  return (
    <Fig caption={`A 4×4 template cut from the 12×12 image. Each cell of the score map is the cosine between the template and the 4×4 patch whose top-left corner is that cell (cv2.TM_CCORR_NORMED). The map is stretched to show scores from ${fmt(lo, 2)} (empty) to 1 (solid); the single peak sits exactly where the template came from.`}>
      <svg className="m06-fig" viewBox="0 0 480 190" role="img" aria-label={`A 12 by 12 grayscale image, a 4 by 4 template cut from it, and a 9 by 9 map of cosine scores with one peak of value 1 at the template's original position.`}>
        <text className="m06-tick" x={88} y={20} textAnchor="middle">
          image
        </text>
        {image.map((row, y) => row.map((v, x) => <rect key={`i${x}-${y}`} className="m06-px" x={10 + x * c1} y={30 + y * c1} width={c1} height={c1} fillOpacity={v} />))}
        <rect className="m06-box" x={10 + TPL_AT.x * c1} y={30 + TPL_AT.y * c1} width={TPL_N * c1} height={TPL_N * c1} />
        <text className="m06-tick" x={222} y={20} textAnchor="middle">
          template
        </text>
        {template.map((row, y) => row.map((v, x) => <rect key={`t${x}-${y}`} className="m06-px" x={196 + x * c1} y={30 + y * c1} width={c1} height={c1} fillOpacity={v} />))}
        <text className="m06-tick" x={372} y={20} textAnchor="middle">
          score map
        </text>
        {scores.map((row, y) =>
          row.map((v, x) => <rect key={`s${x}-${y}`} className="m06-score" x={305 + x * c2} y={30 + y * c2} width={c2} height={c2} fillOpacity={(v - lo) / (1 - lo)} />),
        )}
        <rect className="m06-box" x={305 + peak.x * c2} y={30 + peak.y * c2} width={c2} height={c2} />
      </svg>
    </Fig>
  )
}
