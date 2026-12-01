import type { CSSProperties } from 'react'

// Three 3D points on the left, one pinhole, an image plane on the right (drawn obliquely so the
// points land at different x). Each ray is a straight line from a point through the pinhole.
const PH = { x: 320, y: 100 }
const PLANE = { x: 470, w: 130, y: 24, h: 152 }
const POINTS = [
  { x: 60, y: 40, lx: 520 },
  { x: 110, y: 120, lx: 566 },
  { x: 80, y: 160, lx: 490 },
]
const landing = (p: { x: number; y: number }, lx: number) => ({ x: lx, y: PH.y + ((PH.y - p.y) / (PH.x - p.x)) * (lx - PH.x) })
const LANDED = POINTS.map((p) => landing(p, p.lx))
const PAD = 10
const BOX = {
  x: Math.min(...LANDED.map((l) => l.x)) - PAD,
  y: Math.min(...LANDED.map((l) => l.y)) - PAD,
  w: Math.max(...LANDED.map((l) => l.x)) - Math.min(...LANDED.map((l) => l.x)) + 2 * PAD,
  h: Math.max(...LANDED.map((l) => l.y)) - Math.min(...LANDED.map((l) => l.y)) + 2 * PAD,
}

/** Decorative: rays from 3D points cross a pinhole and land inverted on an image plane, then a box snaps around them. Pure CSS animation. */
export function HeroMotif() {
  return (
    <svg className="hero-motif" viewBox="0 0 640 200" role="img" aria-label="Decorative motif: rays from three 3D points pass through a pinhole and land inverted on an image plane, then a bounding box snaps around the projected points.">
      <line className="hm-barrier" x1={PH.x} y1="10" x2={PH.x} y2={PH.y - 4} />
      <line className="hm-barrier" x1={PH.x} y1={PH.y + 4} x2={PH.x} y2="190" />
      <rect className="hm-plane" x={PLANE.x} y={PLANE.y} width={PLANE.w} height={PLANE.h} rx="4" />
      <text className="hm-lbl" x="20" y="16">3D points</text>
      <text className="hm-lbl" x={PH.x} y="6" textAnchor="middle">pinhole</text>
      <text className="hm-lbl" x={PLANE.x + PLANE.w} y="196" textAnchor="end">image plane</text>
      <g className="hm-run">
        {POINTS.map((p, i) => {
          const l = LANDED[i]
          const style = { ['--i' as string]: i } as CSSProperties
          return (
            <g key={i} style={style}>
              <path className="hm-ray" pathLength={1} d={`M${p.x} ${p.y} L${PH.x} ${PH.y} L${l.x} ${l.y}`} />
              <circle className="hm-pt" cx={p.x} cy={p.y} r="4.5" />
              <circle className="hm-img" cx={l.x} cy={l.y} r="4" />
            </g>
          )
        })}
        <rect className="hm-box" x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx="3" />
      </g>
    </svg>
  )
}
