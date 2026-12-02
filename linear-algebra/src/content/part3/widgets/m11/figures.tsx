import { Fig, apply, mul, rotation, transpose, unitCircle, type Mat2, type Vec2 } from '../../../../components'

const K = 36
const PW = 240
const PH = 230

/** Four panels: unit circle, after Q^T, after Lambda, after Q, for A = [[2, 1], [1, 2]]. */
export function RotateScaleRotate() {
  const Q: Mat2 = rotation(Math.PI / 4) // columns (1,1)/sqrt2 and (-1,1)/sqrt2
  const Qt = transpose(Q)
  const Lam: Mat2 = [3, 0, 0, 1]
  const stages: { title: string; m: Mat2 }[] = [
    { title: '1. Unit circle', m: [1, 0, 0, 1] },
    { title: '2. After Qᵀ', m: Qt },
    { title: '3. After Λ', m: mul(Lam, Qt) },
    { title: '4. After Q = A', m: mul(Q, mul(Lam, Qt)) },
  ]
  const circle = unitCircle(96)
  const q1: Vec2 = [Math.SQRT1_2, Math.SQRT1_2]
  const q2: Vec2 = [-Math.SQRT1_2, Math.SQRT1_2]
  return (
    <Fig caption="The matrix A = [[2, 1], [1, 2]] as three steps. The dashed cyan line is the direction of q₁ = (1, 1)/√2 and the dashed magenta line is q₂ = (−1, 1)/√2. Qᵀ turns them onto the coordinate axes, Λ = diag(3, 1) stretches the horizontal axis by 3, and Q turns everything back. The green dot follows the point (1, 0).">
      <svg className="m11-fig" viewBox="0 0 480 480" role="img" aria-label="Four panels. A unit circle; the circle turned by minus 45 degrees so the eigenvectors lie on the axes; the circle stretched to an ellipse with semi-axes 3 and 1 along the axes; and the ellipse turned back by 45 degrees, which is the image of the circle under A.">
        {stages.map((s, i) => {
          const ox = (i % 2) * PW
          const oy = Math.floor(i / 2) * PH + 10
          const cx = PW / 2
          const cy = PH / 2 + 8
          const P = (v: Vec2): string => `${(cx + v[0] * K).toFixed(1)},${(cy - v[1] * K).toFixed(1)}`
          const ev = (v: Vec2): [number, number, number, number] => {
            const m = apply(s.m, v)
            const n = Math.hypot(m[0], m[1])
            const len = n + 0.35
            return [cx - (m[0] / n) * len * K, cy + (m[1] / n) * len * K, cx + (m[0] / n) * len * K, cy - (m[1] / n) * len * K]
          }
          const e1 = ev(q1)
          const e2 = ev(q2)
          const dot = apply(s.m, [1, 0])
          return (
            <g key={s.title} transform={`translate(${ox},${oy})`}>
              <rect className="m11-panel" x={2} y={2} width={PW - 4} height={PH - 4} rx={6} />
              <line className="m11-q1 m11-dash" x1={e1[0]} y1={e1[1]} x2={e1[2]} y2={e1[3]} />
              <line className="m11-q2 m11-dash" x1={e2[0]} y1={e2[1]} x2={e2[2]} y2={e2[3]} />
              <polyline className="m11-ring-r" fill="none" points={circle.map((p) => P(apply(s.m, p))).join(' ')} />
              <circle className="m11-dot-r" cx={cx + dot[0] * K} cy={cy - dot[1] * K} r={5} />
              <text className="m11-lab" x={PW / 2} y={22} textAnchor="middle">{s.title}</text>
            </g>
          )
        })}
      </svg>
    </Fig>
  )
}
