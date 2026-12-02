import { useUid } from '../../../../components'
import { alignToPeak, orientationHistogram, peakBin, shiftHist } from './histogram'

export function PipelineFig() {
  const uid = useUid()
  const boxes = [
    { x: 6, a: 'Detect', b: 'where to look' },
    { x: 126, a: 'Describe', b: 'what it looks like' },
    { x: 246, a: 'Match', b: 'nearest vs second' },
    { x: 366, a: 'Verify', b: 'geometry agrees' },
  ]
  return (
    <svg viewBox="0 0 480 120" role="img" aria-label="Four stages: detect keypoints, describe patches, match with a ratio test, verify with RANSAC">
      <defs>
        <marker id={`${uid}a`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path d="M0 0 L10 5 L0 10 z" className="s-accf" />
        </marker>
      </defs>
      {boxes.map((bx, i) => (
        <g key={bx.a}>
          <rect className="s-box" x={bx.x} y={30} width={108} height={52} rx={6} />
          <text className="wt-b" x={bx.x + 54} y={52} textAnchor="middle">{i + 1}. {bx.a}</text>
          <text className="wt" x={bx.x + 54} y={70} textAnchor="middle">{bx.b}</text>
          {i < 3 && <line className="s-line" x1={bx.x + 110} x2={bx.x + 126} y1={56} y2={56} markerEnd={`url(#${uid}a)`} />}
        </g>
      ))}
      <text className="wt" x={60} y={104} textAnchor="middle">~1000s of points</text>
      <text className="wt" x={180} y={104} textAnchor="middle">128 numbers each</text>
      <text className="wt" x={300} y={104} textAnchor="middle">drops ambiguous</text>
      <text className="wt" x={420} y={104} textAnchor="middle">drops outliers</text>
    </svg>
  )
}

export function OrientationFig() {
  const h = orientationHistogram()
  const rotated = shiftHist(h, 9) // patch rotated by 90 degrees
  const rows = [
    { label: 'patch', data: h, y: 28 },
    { label: 'same patch rotated by 90 degrees: the bars slide round the circle', data: rotated, y: 98 },
    { label: 'both after rotating so the tallest bar is at 0: identical', data: alignToPeak(rotated), y: 168 },
  ]
  const bw = 12
  const pk = [peakBin(h), peakBin(rotated), 0]
  return (
    <svg viewBox="0 0 480 190" role="img" aria-label="A 36-bin gradient orientation histogram, the same histogram after a 90 degree rotation of the patch, and after aligning to the peak">
      {rows.map((r, ri) => (
        <g key={ri}>
          <text className="wt" x={24} y={r.y - 18}>{r.label}</text>
          <line className="w-axis" x1={24} x2={24 + 36 * bw} y1={r.y + 38} y2={r.y + 38} />
          {r.data.map((v, i) => (
            <rect key={i} className={i === pk[ri] ? 'w-bar2' : 'w-bar'} x={24 + i * bw + 1} y={r.y + 38 - 52 * v} width={bw - 2} height={52 * v} />
          ))}
        </g>
      ))}
    </svg>
  )
}

export function RatioFig() {
  const panels = [
    { x0: 0, q: [50, 80], n1: [84, 74], n2: [165, 40], title: 'distinctive match', verdict: 'accept' },
    { x0: 240, q: [50, 70], n1: [100, 62], n2: [96, 100], title: 'ambiguous match', verdict: 'reject' },
  ]
  return (
    <svg viewBox="0 0 480 170" role="img" aria-label="Two panels in descriptor space. Left: the nearest neighbour is much closer than the second nearest, so the match is accepted. Right: the two nearest neighbours are almost equally close, so the match is rejected.">
      {panels.map((p) => {
        const d1 = Math.hypot(p.n1[0] - p.q[0], p.n1[1] - p.q[1])
        const d2 = Math.hypot(p.n2[0] - p.q[0], p.n2[1] - p.q[1])
        const ratio = d1 / d2
        return (
          <g key={p.title} transform={`translate(${p.x0} 0)`}>
            <rect className="w-box" x={6} y={4} width={228} height={134} />
            <circle className="w-grid" cx={p.q[0]} cy={p.q[1]} r={d2} strokeDasharray="4 3" />
            <circle className="w-grid" cx={p.q[0]} cy={p.q[1]} r={d1} />
            <line className="w-grid" x1={p.q[0]} y1={p.q[1]} x2={p.n1[0]} y2={p.n1[1]} />
            <circle className="w-ok" cx={p.n1[0]} cy={p.n1[1]} r={5} />
            <circle className="w-bad" cx={p.n2[0]} cy={p.n2[1]} r={5} />
            <circle className="w-bar" cx={p.q[0]} cy={p.q[1]} r={5} />
            <text className="wt-b" x={12} y={20}>{p.title}</text>
            <text className="wt" x={12} y={154}>d1 {d1.toFixed(0)}, d2 {d2.toFixed(0)}, ratio {ratio.toFixed(2)}: {p.verdict}</text>
          </g>
        )
      })}
    </svg>
  )
}
