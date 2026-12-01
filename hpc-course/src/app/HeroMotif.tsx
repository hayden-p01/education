import type { CSSProperties } from 'react'

const LANES = 32
const W = 640
const LANE_W = 12
const GAP = (W - LANES * LANE_W) / (LANES - 1)

/** Decorative: one instruction fans out to 32 lanes that light in sequence (a warp). Pure CSS animation. */
export function HeroMotif() {
  return (
    <svg className="hero-motif" viewBox={`0 0 ${W} 120`} role="img" aria-label="Decorative motif: the 32 lanes of one GPU warp lighting in sequence under a single instruction.">
      <defs>
        <linearGradient id="hm-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={W} y2="0">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="0.55" stopColor="var(--syn-type)" />
          <stop offset="1" stopColor="var(--heat)" />
        </linearGradient>
      </defs>
      <rect className="hm-instr" x={W / 2 - 70} y="2" width="140" height="22" rx="5" />
      <text className="hm-instr-t" x={W / 2} y="17" textAnchor="middle">fma.f32</text>
      {Array.from({ length: LANES }, (_, i) => {
        const x = i * (LANE_W + GAP)
        const cx = x + LANE_W / 2
        return (
          <g key={i} style={{ ['--i' as string]: i } as CSSProperties}>
            <path className="hm-trace" d={`M${W / 2} 24 V40 H${cx} V84`} />
            <rect className="hm-lane" x={x} y="84" width={LANE_W} height="30" rx="2.5" />
          </g>
        )
      })}
    </svg>
  )
}
