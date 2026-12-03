import { useMemo } from 'react'

/** 1D picture of "frequency": a slow wave plus a fast wiggle, blurred, and then differentiated. */
export function FrequencyFig() {
  const { x, xb, d, db } = useMemo(() => {
    const n = 64
    const x = Array.from({ length: n }, (_, i) => 128 + 40 * Math.sin((2 * Math.PI * i) / 32) + 6 * Math.sin((2 * Math.PI * i) / 4))
    const xb = x.map((_, i) => {
      let s = 0
      for (let j = -2; j <= 2; j++) s += x[Math.min(n - 1, Math.max(0, i + j))]
      return s / 5
    })
    const diff = (a: number[]) => a.slice(1).map((v, i) => v - a[i])
    return { x, xb, d: diff(x), db: diff(xb) }
  }, [])
  const X = (i: number) => 30 + i * 8.5
  const Yt = (v: number) => 92 - (v - 128) * 1.3
  const Yb = (v: number) => 256 - v * 4
  const pl = (a: number[], Y: (v: number) => number) => a.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')
  return (
    <svg viewBox="0 0 600 330" role="img" aria-label="Top: a brightness profile along one image row made of a slow wave of 40 gray levels plus a fast wiggle of 6 gray levels, and the same profile after a 5 pixel box blur, which keeps the slow wave and removes the wiggle. Bottom: the pixel-to-pixel difference of both. The difference of the raw profile is jagged because the wiggle swings it as much as the slow wave does. The difference of the blurred profile is a smooth curve.">
      <text className="t t-b" x={30} y={16}>Brightness along one row (64 pixels)</text>
      <line className="s-grid" x1={30} y1={Yt(128)} x2={574} y2={Yt(128)} />
      <polyline className="s-line" fill="none" points={pl(x, Yt)} />
      <polyline className="s-lineacc" fill="none" points={pl(xb, Yt)} />
      <text className="t t-s" x={30} y={170}>gray: slow wave (32 px) + wiggle (4 px). cyan: after a 5 px box blur.</text>
      <text className="t t-b" x={30} y={190}>Change from one pixel to the next (the derivative)</text>
      <line className="s-grid" x1={30} y1={Yb(0)} x2={574} y2={Yb(0)} />
      <polyline className="s-lineheat" fill="none" points={pl(d, Yb)} />
      <polyline className="s-lineacc" fill="none" points={pl(db, Yb)} />
      <text className="t t-s" x={30} y={326}>magenta: derivative of the original. cyan: derivative of the blurred row.</text>
    </svg>
  )
}

/** Three windows (flat, edge, corner), each with the scatter of its gradients (Gu, Gv). */
export function StructureTensorFig() {
  const panels = useMemo(() => {
    const jitter = (i: number) => ((i * 37) % 11) / 11 - 0.5
    const flat = Array.from({ length: 16 }, (_, i) => [jitter(i) * 4, jitter(i + 5) * 4])
    const edge = Array.from({ length: 16 }, (_, i) => [34 + jitter(i) * 6, jitter(i + 3) * 3])
    const corner = Array.from({ length: 16 }, (_, i) => (i < 8 ? [34 + jitter(i) * 6, jitter(i + 3) * 3] : [jitter(i) * 3, -34 + jitter(i + 2) * 6])) // the bottom edge goes bright to dark as v grows, so Gv < 0
    return [
      { name: 'flat', pts: flat, note: 'both eigenvalues small' },
      { name: 'edge', pts: edge, note: 'one large, one near zero' },
      { name: 'corner', pts: corner, note: 'both large' },
    ]
  }, [])
  return (
    <svg viewBox="0 0 600 340" role="img" aria-label="Three small image windows and below each a scatter plot of the gradient vectors (Gu, Gv) found inside it. In a flat window all gradients sit at the origin. At an edge they all lie along one direction. At a corner they spread along two directions. The structure tensor eigenvalues measure the spread along the two principal directions.">
      {panels.map((p, k) => {
        const ox = 20 + k * 195
        const cx = ox + 70
        const cy = 235
        return (
          <g key={p.name}>
            <text className="t t-b" x={ox} y={18}>{p.name}</text>
            <rect className="s-box" x={ox} y={28} width={140} height={100} />
            {p.name === 'edge' && <rect className="s-accf" x={ox + 70} y={28} width={70} height={100} />}
            {p.name === 'corner' && <rect className="s-accf" x={ox + 70} y={28} width={70} height={50} />}
            {p.name === 'edge' && <line className="s-lineheat" x1={ox + 70} y1={28} x2={ox + 70} y2={128} />}
            {p.name === 'corner' && <polyline className="s-lineheat" fill="none" points={`${ox + 70},28 ${ox + 70},78 ${ox + 140},78`} />}
            <line className="s-grid" x1={cx - 62} y1={cy} x2={cx + 62} y2={cy} />
            <line className="s-grid" x1={cx} y1={cy - 62} x2={cx} y2={cy + 62} />
            {p.pts.map(([gx, gy], i) => (
              <circle key={i} className="s-accf" cx={cx + gx} cy={cy - gy} r={3} />
            ))}
            <text className="t t-s" x={cx + 40} y={cy + 14}>Gu</text>
            <text className="t t-s" x={cx + 6} y={cy - 54}>Gv</text>
            <text className="t t-s" x={ox} y={318}>{p.note}</text>
          </g>
        )
      })}
      <text className="t t-s" x={20} y={160}>Each dot below is the gradient (Gu, Gv) of one pixel in the window above it.</text>
    </svg>
  )
}
